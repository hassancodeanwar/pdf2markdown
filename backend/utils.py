import os
import zipfile
from datetime import datetime, timedelta
from pathlib import Path


def ensure_directories():
    uploads_dir = Path('uploads')
    outputs_dir = Path('outputs')
    uploads_dir.mkdir(exist_ok=True)
    outputs_dir.mkdir(exist_ok=True)
    return uploads_dir, outputs_dir


def cleanup_old_files(directory: Path, hours: int = 1):
    cutoff_time = datetime.now() - timedelta(hours=hours)

    for file_path in directory.glob('*'):
        if file_path.is_file():
            file_time = datetime.fromtimestamp(file_path.stat().st_mtime)
            if file_time < cutoff_time:
                try:
                    file_path.unlink()
                    print(f"Deleted old file: {file_path}")
                except Exception as e:
                    print(f"Failed to delete {file_path}: {e}")


def create_zip(file_paths: list, output_path: str):
    with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file_path in file_paths:
            if os.path.exists(file_path):
                zipf.write(file_path, os.path.basename(file_path))


def get_safe_filename(filename: str) -> str:
    filename = os.path.basename(filename)

    filename = "".join(c for c in filename if c.isalnum() or c in (' ', '.', '_', '-'))

    return filename.strip()
