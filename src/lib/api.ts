import { ConversionSettings } from '../types';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const api = {
  async uploadFiles(files: File[], jobId: string, settings: ConversionSettings) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    formData.append('job_id', jobId);
    formData.append('settings', JSON.stringify(settings));

    const response = await fetch(`${BACKEND_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload files');
    }

    return response.json();
  },

  async convertFiles(jobId: string) {
    const response = await fetch(`${BACKEND_URL}/api/convert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ job_id: jobId }),
    });

    if (!response.ok) {
      throw new Error('Failed to start conversion');
    }

    return response.json();
  },

  async getJobStatus(jobId: string) {
    const response = await fetch(`${BACKEND_URL}/api/status/${jobId}`);

    if (!response.ok) {
      throw new Error('Failed to get job status');
    }

    return response.json();
  },

  async downloadFile(fileId: string, filename: string) {
    const response = await fetch(`${BACKEND_URL}/api/download/${fileId}`);

    if (!response.ok) {
      throw new Error('Failed to download file');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.pdf', '.md');
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  async downloadAll(jobId: string) {
    const response = await fetch(`${BACKEND_URL}/api/download-all/${jobId}`);

    if (!response.ok) {
      throw new Error('Failed to download all files');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversion-${jobId}.zip`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
