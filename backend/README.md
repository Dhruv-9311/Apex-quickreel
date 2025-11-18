# Backend Server

This is the backend server for the Apex video editor MVP.

## Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Start the server:
```bash
npm run dev
```

Or for production:
```bash
npm start
```

The server will run on `http://localhost:3001` by default.

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/upload-template` - Upload a template file (single file)
- `POST /api/render` - Start rendering (requires both `file` and `template` in form data)
- `GET /api/status/:jobId` - Get job status
- `GET /api/templates` - List all uploaded templates
- `DELETE /api/templates/:templateId` - Delete a template

## Local Storage

Files are stored locally in:
- `uploads/` - Uploaded media files
- `templates/` - Uploaded template files
- `outputs/` - Rendered output files
- `jobs/` - Job status files (JSON)

These directories are created automatically on server start.

## Notes

- This is an MVP implementation. Video processing is simulated (files are copied).
- For production, you would use ffmpeg or similar tools for actual video processing.
- No database is used - all data is stored in memory and files.
- Maximum file size is 500MB.

