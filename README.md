# PDF to Markdown Converter

A modern web application for converting PDF files to Markdown format with real-time progress tracking and batch processing capabilities.

## Features

- **Drag & Drop Interface**: Easy file upload with drag-and-drop support
- **Batch Processing**: Convert up to 3 PDF files simultaneously
- **Real-time Progress**: Track conversion status for each file
- **Customizable Settings**: Configure table detection, heading detection, and heading styles
- **Multiple Download Options**: Download individual files or all files as a ZIP archive
- **Preview Functionality**: Preview converted Markdown content before downloading
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development and building
- Tailwind CSS for styling
- Lucide React for icons
- Supabase for database

### Backend
- Python Flask for REST API
- pdfplumber for PDF text extraction
- PyPDF2 for PDF processing
- Supabase for data persistence

## Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- Supabase account (free tier works fine)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

### 2. Configure Environment Variables

#### Frontend (.env)
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_BACKEND_URL=http://localhost:5000
```

#### Backend (backend/.env)
Create a `.env` file in the `backend` directory:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. Database Setup

The database schema has been automatically created with the following tables:

- `conversion_jobs`: Tracks conversion batches
- `conversion_files`: Tracks individual file conversions

You can view the schema in the Supabase dashboard under "Table Editor".

### 4. Run the Application

#### Start the Backend Server

```bash
cd backend
python app.py
```

The backend server will start on `http://localhost:5000`

#### Start the Frontend Development Server

In a new terminal:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. **Upload Files**: Drag and drop up to 3 PDF files or click to browse
2. **Configure Settings**: Expand the settings panel to adjust conversion options
   - Table Detection: Automatically detect and convert tables
   - Heading Detection: Auto-detect document headings
   - Heading Style: Choose between ATX (# Heading) or Setext (underlined) style
3. **Convert**: Click "Convert All" to start the conversion process
4. **Monitor Progress**: Watch real-time status updates for each file
5. **Download**: Download individual Markdown files or all files as a ZIP

## API Endpoints

### POST `/api/upload`
Upload PDF files for conversion
- **Body**: multipart/form-data with files, job_id, and settings
- **Response**: List of uploaded files with IDs

### POST `/api/convert`
Start the conversion process
- **Body**: `{ "job_id": "uuid" }`
- **Response**: Success message

### GET `/api/status/:job_id`
Get conversion status for a job
- **Response**: Job details and file statuses

### GET `/api/download/:file_id`
Download a converted Markdown file
- **Response**: Markdown file

### GET `/api/download-all/:job_id`
Download all converted files as ZIP
- **Response**: ZIP archive

## Project Structure

```
project/
├── src/
│   ├── components/
│   │   ├── FileUpload.tsx        # File upload component
│   │   ├── ConversionStatus.tsx  # Status display component
│   │   ├── DownloadSection.tsx   # Download interface component
│   │   └── Settings.tsx          # Settings panel component
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client
│   │   ├── api.ts               # API service
│   │   └── utils.ts             # Utility functions
│   ├── types.ts                 # TypeScript type definitions
│   ├── App.tsx                  # Main application component
│   └── main.tsx                 # Application entry point
├── backend/
│   ├── app.py                   # Flask application
│   ├── converter.py             # PDF to Markdown converter
│   ├── utils.py                 # Backend utilities
│   └── requirements.txt         # Python dependencies
└── README.md
```

## Conversion Features

### Table Detection
Automatically detects tables in PDFs and converts them to Markdown table format:

```markdown
| Header 1 | Header 2 | Header 3 |
| --- | --- | --- |
| Cell 1 | Cell 2 | Cell 3 |
```

### Heading Detection
Intelligently detects headings based on:
- All-caps text
- Short lines followed by blank lines
- Numbered sections
- Font size differences (when available)

### Heading Styles

**ATX Style:**
```markdown
# Heading 1
## Heading 2
### Heading 3
```

**Setext Style:**
```markdown
Heading 1
=========

Heading 2
---------
```

## File Limits

- Maximum 3 files per batch
- Maximum 10MB per file
- Only PDF files are accepted

## Automatic Cleanup

The system automatically cleans up temporary files older than 1 hour to save disk space.

## Troubleshooting

### Backend Connection Error
- Ensure the backend server is running on port 5000
- Check that `VITE_BACKEND_URL` in frontend `.env` matches the backend URL
- Verify firewall settings allow connections to port 5000

### Supabase Connection Error
- Verify environment variables are correctly set
- Check that Supabase project is active
- Ensure API keys have the correct permissions

### Conversion Errors
- Verify PDF files are not corrupted
- Check PDF file size is under 10MB
- Ensure PDF is not password-protected

## Development

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Run Type Checking

```bash
npm run typecheck
```

### Run Linting

```bash
npm run lint
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
