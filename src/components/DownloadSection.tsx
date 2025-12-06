import { Download, FileText, Eye, Package } from 'lucide-react';
import { ConversionFile } from '../types';
import { formatFileSize } from '../lib/utils';
import { api } from '../lib/api';
import { useState } from 'react';

interface DownloadSectionProps {
  files: ConversionFile[];
  jobId: string;
}

export function DownloadSection({ files, jobId }: DownloadSectionProps) {
  const [previewFile, setPreviewFile] = useState<ConversionFile | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  const completedFiles = files.filter((file) => file.status === 'completed');

  const handleDownload = async (file: ConversionFile) => {
    try {
      setDownloading(file.id);
      await api.downloadFile(file.id, file.filename);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download file');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadAll = async () => {
    try {
      setDownloading('all');
      await api.downloadAll(jobId);
    } catch (error) {
      console.error('Download all failed:', error);
      alert('Failed to download files');
    } finally {
      setDownloading(null);
    }
  };

  if (completedFiles.length === 0) {
    return null;
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">
            Completed Files ({completedFiles.length})
          </h3>
          {completedFiles.length > 1 && (
            <button
              onClick={handleDownloadAll}
              disabled={downloading === 'all'}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Package className="w-4 h-4" />
              {downloading === 'all' ? 'Downloading...' : 'Download All (ZIP)'}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {completedFiles.map((file) => (
            <div
              key={file.id}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {file.filename.replace('.pdf', '.md')}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatFileSize(file.file_size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => setPreviewFile(file)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => handleDownload(file)}
                    disabled={downloading === file.id}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" />
                    {downloading === file.id ? 'Downloading...' : 'Download'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {previewFile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">
                Preview: {previewFile.filename.replace('.pdf', '.md')}
              </h3>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-2xl leading-none">&times;</span>
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">
                {previewFile.markdown_content}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
