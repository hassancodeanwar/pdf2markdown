export interface ConversionFile {
  id: string;
  job_id: string;
  filename: string;
  file_size: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error_message?: string;
  markdown_content?: string;
  created_at: string;
  completed_at?: string;
  file?: File;
}

export interface ConversionJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  created_at: string;
  completed_at?: string;
  total_files: number;
  processed_files: number;
  settings: ConversionSettings;
}

export interface ConversionSettings {
  tableDetection: boolean;
  headingDetection: boolean;
  headingStyle: 'atx' | 'setext';
}

export interface UploadedFile {
  id: string;
  file: File;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
}
