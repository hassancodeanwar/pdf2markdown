import os
import json
import threading
from pathlib import Path
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import create_client, Client
from converter import PDFToMarkdownConverter
from utils import ensure_directories, cleanup_old_files, create_zip, get_safe_filename

load_dotenv()

app = Flask(__name__)
CORS(app)

supabase_url = os.getenv('SUPABASE_URL')
supabase_key = os.getenv('SUPABASE_SERVICE_ROLE_KEY')

if not supabase_url or not supabase_key:
    raise Exception('Missing Supabase environment variables')

supabase: Client = create_client(supabase_url, supabase_key)

uploads_dir, outputs_dir = ensure_directories()


def convert_file_background(file_id: str, pdf_path: str, settings: dict):
    try:
        supabase.table('conversion_files').update({
            'status': 'processing'
        }).eq('id', file_id).execute()

        converter = PDFToMarkdownConverter(settings)
        markdown_content = converter.convert(pdf_path)

        output_filename = Path(pdf_path).stem + '.md'
        output_path = outputs_dir / f"{file_id}_{output_filename}"

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(markdown_content)

        supabase.table('conversion_files').update({
            'status': 'completed',
            'markdown_content': markdown_content,
            'completed_at': 'now()'
        }).eq('id', file_id).execute()

        job_result = supabase.table('conversion_files').select('job_id').eq('id', file_id).single().execute()
        if job_result.data:
            job_id = job_result.data['job_id']

            files_result = supabase.table('conversion_files').select('status').eq('job_id', job_id).execute()
            if files_result.data:
                all_complete = all(f['status'] in ['completed', 'error'] for f in files_result.data)
                if all_complete:
                    supabase.table('conversion_jobs').update({
                        'status': 'completed',
                        'completed_at': 'now()'
                    }).eq('id', job_id).execute()

    except Exception as e:
        error_message = str(e)
        print(f"Conversion error for file {file_id}: {error_message}")

        supabase.table('conversion_files').update({
            'status': 'error',
            'error_message': error_message,
            'completed_at': 'now()'
        }).eq('id', file_id).execute()


@app.route('/api/upload', methods=['POST'])
def upload_files():
    try:
        files = request.files.getlist('files')
        job_id = request.form.get('job_id')
        settings = json.loads(request.form.get('settings', '{}'))

        if not files or not job_id:
            return jsonify({'error': 'Missing files or job_id'}), 400

        uploaded_files = []

        for file in files:
            if file.filename and file.filename.endswith('.pdf'):
                safe_filename = get_safe_filename(file.filename)
                file_path = uploads_dir / f"{job_id}_{safe_filename}"
                file.save(file_path)

                file_size = os.path.getsize(file_path)

                result = supabase.table('conversion_files').insert({
                    'job_id': job_id,
                    'filename': safe_filename,
                    'file_size': file_size,
                    'status': 'pending'
                }).execute()

                if result.data:
                    uploaded_files.append(result.data[0])

        return jsonify({
            'success': True,
            'files': uploaded_files
        })

    except Exception as e:
        print(f"Upload error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/convert', methods=['POST'])
def convert_files():
    try:
        data = request.json
        job_id = data.get('job_id')

        if not job_id:
            return jsonify({'error': 'Missing job_id'}), 400

        job_result = supabase.table('conversion_jobs').select('settings').eq('id', job_id).single().execute()
        if not job_result.data:
            return jsonify({'error': 'Job not found'}), 404

        settings = job_result.data['settings']

        files_result = supabase.table('conversion_files').select('*').eq('job_id', job_id).execute()
        if not files_result.data:
            return jsonify({'error': 'No files found for job'}), 404

        supabase.table('conversion_jobs').update({
            'status': 'processing'
        }).eq('id', job_id).execute()

        for file_data in files_result.data:
            file_id = file_data['id']
            filename = file_data['filename']
            pdf_path = uploads_dir / f"{job_id}_{filename}"

            if pdf_path.exists():
                thread = threading.Thread(
                    target=convert_file_background,
                    args=(file_id, str(pdf_path), settings)
                )
                thread.start()

        return jsonify({'success': True, 'message': 'Conversion started'})

    except Exception as e:
        print(f"Convert error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/status/<job_id>', methods=['GET'])
def get_status(job_id):
    try:
        job_result = supabase.table('conversion_jobs').select('*').eq('id', job_id).single().execute()
        files_result = supabase.table('conversion_files').select('*').eq('job_id', job_id).execute()

        return jsonify({
            'job': job_result.data,
            'files': files_result.data
        })

    except Exception as e:
        print(f"Status error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/download/<file_id>', methods=['GET'])
def download_file(file_id):
    try:
        result = supabase.table('conversion_files').select('*').eq('id', file_id).single().execute()

        if not result.data:
            return jsonify({'error': 'File not found'}), 404

        filename = result.data['filename']
        output_filename = Path(filename).stem + '.md'
        output_path = outputs_dir / f"{file_id}_{output_filename}"

        if not output_path.exists():
            return jsonify({'error': 'Converted file not found'}), 404

        return send_file(
            output_path,
            as_attachment=True,
            download_name=output_filename,
            mimetype='text/markdown'
        )

    except Exception as e:
        print(f"Download error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/download-all/<job_id>', methods=['GET'])
def download_all(job_id):
    try:
        files_result = supabase.table('conversion_files').select('*').eq('job_id', job_id).eq('status', 'completed').execute()

        if not files_result.data:
            return jsonify({'error': 'No completed files found'}), 404

        markdown_files = []
        for file_data in files_result.data:
            file_id = file_data['id']
            filename = file_data['filename']
            output_filename = Path(filename).stem + '.md'
            output_path = outputs_dir / f"{file_id}_{output_filename}"

            if output_path.exists():
                markdown_files.append(str(output_path))

        if not markdown_files:
            return jsonify({'error': 'No files to download'}), 404

        zip_path = outputs_dir / f"{job_id}_all.zip"
        create_zip(markdown_files, str(zip_path))

        return send_file(
            zip_path,
            as_attachment=True,
            download_name=f"conversion-{job_id}.zip",
            mimetype='application/zip'
        )

    except Exception as e:
        print(f"Download all error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    cleanup_old_files(uploads_dir)
    cleanup_old_files(outputs_dir)

    print("Starting PDF to Markdown Converter API...")
    print(f"Uploads directory: {uploads_dir.absolute()}")
    print(f"Outputs directory: {outputs_dir.absolute()}")

    app.run(host='0.0.0.0', port=5000, debug=True)
