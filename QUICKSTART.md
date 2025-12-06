# Quick Start Guide

Get your PDF to Markdown converter running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
cd backend
pip install -r requirements.txt
cd ..
```

## Step 2: Configure Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Project Settings > API
4. Copy your project URL and API keys

## Step 3: Set Up Environment Variables

### Frontend (.env in root directory)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_BACKEND_URL=http://localhost:5000
```

### Backend (backend/.env)
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

## Step 4: Run the Application

### Terminal 1 - Start Backend
```bash
cd backend
python app.py
```

You should see:
```
Starting PDF to Markdown Converter API...
* Running on http://0.0.0.0:5000
```

### Terminal 2 - Start Frontend
```bash
npm run dev
```

You should see:
```
Local: http://localhost:5173
```

## Step 5: Use the Application

1. Open your browser to `http://localhost:5173`
2. Drag and drop a PDF file (or click to browse)
3. Click "Convert All"
4. Download your Markdown file!

## Troubleshooting

### "Failed to start conversion" Error
- Make sure the backend server is running on port 5000
- Check that both .env files are configured correctly

### Database Error
- Verify your Supabase credentials are correct
- Check that the database tables were created (they should be automatic)
- Go to Supabase Dashboard > Table Editor to verify tables exist

### Port Already in Use
If port 5000 is already in use, you can change it:

1. In `backend/app.py`, change the last line to use a different port:
   ```python
   app.run(host='0.0.0.0', port=5001, debug=True)
   ```

2. Update frontend `.env`:
   ```env
   VITE_BACKEND_URL=http://localhost:5001
   ```

## Need More Help?

Check the full [README.md](./README.md) for detailed documentation.
