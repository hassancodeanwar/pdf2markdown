import { Upload, X, FileText } from 'lucide-react';
import { formatFileSize, validatePdfFile } from '../lib/utils';

interface FileUploadProps {
  files: File[];
  onFilesAdd: (files: File[]) => void;
  onFileRemove: (index: number) => void;
  disabled: boolean;
}

export function FileUpload({
  files,
  onFilesAdd,
  onFileRemove,
  disabled,
}: FileUploadProps) {
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;

    const droppedFiles = Array.from(e.dataTransfer.files);
    const validFiles: File[] = [];
    const errors: string[] = [];

    droppedFiles.forEach((file) => {
      const validation = validatePdfFile(file);
      if (validation.valid) {
        validFiles.push(file);
      } else {
        errors.push(`${file.name}: ${validation.error}`);
      }
    });

    if (errors.length > 0) {
      alert(`Some files were rejected:\n${errors.join('\n')}`);
    }

    if (validFiles.length > 0) {
      onFilesAdd(validFiles);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    const selectedFiles = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    const errors: string[] = [];

    selectedFiles.forEach((file) => {
      const validation = validatePdfFile(file);
      if (validation.valid) {
        validFiles.push(file);
      } else {
        errors.push(`${file.name}: ${validation.error}`);
      }
    });

    if (errors.length > 0) {
      alert(`Some files were rejected:\n${errors.join('\n')}`);
    }

    if (validFiles.length > 0) {
      onFilesAdd(validFiles);
    }

    e.target.value = '';
  };

  const canAddMore = files.length < 3;

  return (
    <div className="space-y-4">
      {canAddMore && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
            disabled
              ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
              : 'border-blue-300 bg-blue-50 hover:border-blue-400 hover:bg-blue-100 cursor-pointer'
          }`}
        >
          <input
            type="file"
            id="file-input"
            multiple
            accept=".pdf"
            onChange={handleFileInput}
            disabled={disabled}
            className="hidden"
          />
          <label
            htmlFor="file-input"
            className={disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  Drop PDF files here
                </p>
                <p className="text-sm text-gray-600">
                  or click to browse (max 3 files, 10MB each)
                </p>
              </div>
            </div>
          </label>
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900">
            Selected Files ({files.length}/3)
          </h3>
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-600">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              {!disabled && (
                <button
                  onClick={() => onFileRemove(index)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  title="Remove file"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
