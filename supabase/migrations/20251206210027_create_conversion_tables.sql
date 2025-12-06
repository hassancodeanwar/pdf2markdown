/*
  # PDF to Markdown Converter Database Schema

  1. New Tables
    - conversion_jobs: Track overall conversion batches
      - id (uuid, primary key) - Unique job identifier
      - status (text) - Job status: pending, processing, completed, error
      - created_at (timestamptz) - Job creation timestamp
      - completed_at (timestamptz) - Job completion timestamp
      - total_files (integer) - Total number of files in job
      - processed_files (integer) - Number of processed files
      - settings (jsonb) - Conversion settings (table detection, heading style, etc)
    
    - conversion_files: Track individual files in a batch
      - id (uuid, primary key) - Unique file identifier
      - job_id (uuid, foreign key) - Reference to conversion job
      - filename (text) - Original PDF filename
      - file_size (integer) - File size in bytes
      - status (text) - File status: pending, processing, completed, error
      - error_message (text) - Error message if conversion failed
      - markdown_content (text) - Converted markdown content
      - created_at (timestamptz) - File upload timestamp
      - completed_at (timestamptz) - Conversion completion timestamp

  2. Security
    - Enable RLS on both tables
    - Public access for read/write (no authentication required for this demo app)
    - In production, you would restrict access based on user sessions

  3. Important Notes
    - Files are stored temporarily and cleaned up after 1 hour
    - Settings are stored as JSONB for flexibility
    - Status tracking allows real-time progress updates
*/

CREATE TABLE IF NOT EXISTS conversion_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  total_files integer NOT NULL DEFAULT 0,
  processed_files integer NOT NULL DEFAULT 0,
  settings jsonb DEFAULT '{"tableDetection": true, "headingDetection": true, "headingStyle": "atx"}'::jsonb
);

CREATE TABLE IF NOT EXISTS conversion_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
  filename text NOT NULL,
  file_size integer NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  error_message text,
  markdown_content text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE conversion_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversion_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to jobs"
  ON conversion_jobs FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access to jobs"
  ON conversion_jobs FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access to jobs"
  ON conversion_jobs FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to files"
  ON conversion_files FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert access to files"
  ON conversion_files FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update access to files"
  ON conversion_files FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_conversion_files_job_id ON conversion_files(job_id);
CREATE INDEX IF NOT EXISTS idx_conversion_jobs_created_at ON conversion_jobs(created_at DESC);