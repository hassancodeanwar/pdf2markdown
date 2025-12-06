import { useState } from 'react';
import { FileText, RotateCcw } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { ConversionStatus } from './components/ConversionStatus';
import { DownloadSection } from './components/DownloadSection';
import { Settings } from './components/Settings';
import { supabase } from './lib/supabase';
import { api } from './lib/api';
import { ConversionFile, ConversionSettings } from './types';

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [conversionFiles, setConversionFiles] = useState<ConversionFile[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [settings, setSettings] = useState<ConversionSettings>({
    tableDetection: true,
    headingDetection: true,
    headingStyle: 'atx',
  });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleFilesAdd = (newFiles: File[]) => {
    const remainingSlots = 3 - files.length;
    const filesToAdd = newFiles.slice(0, remainingSlots);
    setFiles([...files, ...filesToAdd]);
  };

  const handleFileRemove = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleConvert = async () => {
    if (files.length === 0) return;

    try {
      setIsConverting(true);

      const { data: job, error: jobError } = await supabase
        .from('conversion_jobs')
        .insert({
          total_files: files.length,
          settings,
        })
        .select()
        .maybeSingle();

      if (jobError || !job) {
        throw new Error('Failed to create conversion job');
      }

      setJobId(job.id);

      await api.uploadFiles(files, job.id, settings);

      const { data: jobFiles, error: filesError } = await supabase
        .from('conversion_files')
        .select('*')
        .eq('job_id', job.id);

      if (filesError) {
        throw new Error('Failed to fetch conversion files');
      }

      setConversionFiles(jobFiles || []);

      await api.convertFiles(job.id);

      const pollInterval = setInterval(async () => {
        const { data: updatedFiles } = await supabase
          .from('conversion_files')
          .select('*')
          .eq('job_id', job.id);

        if (updatedFiles) {
          setConversionFiles(updatedFiles);

          const allComplete = updatedFiles.every(
            (f) => f.status === 'completed' || f.status === 'error'
          );

          if (allComplete) {
            clearInterval(pollInterval);
            setIsConverting(false);
          }
        }
      }, 2000);
    } catch (error) {
      console.error('Conversion failed:', error);
      alert('Failed to start conversion. Make sure the backend server is running.');
      setIsConverting(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setConversionFiles([]);
    setJobId(null);
    setIsConverting(false);
  };

  const canConvert = files.length > 0 && !isConverting;
  const hasCompletedFiles = conversionFiles.some((f) => f.status === 'completed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              PDF to Markdown Converter
            </h1>
          </div>
          <p className="text-gray-600">
            Convert your PDF files to Markdown format with ease. Upload up to 3 files at once.
          </p>
        </div>

        <div className="space-y-6">
          <Settings
            settings={settings}
            onSettingsChange={setSettings}
            isOpen={settingsOpen}
            onToggle={() => setSettingsOpen(!settingsOpen)}
          />

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <FileUpload
              files={files}
              onFilesAdd={handleFilesAdd}
              onFileRemove={handleFileRemove}
              disabled={isConverting}
            />

            {files.length > 0 && (
              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleConvert}
                  disabled={!canConvert}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConverting ? 'Converting...' : 'Convert All'}
                </button>
                {!isConverting && (
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>

          {conversionFiles.length > 0 && (
            <ConversionStatus files={conversionFiles} />
          )}

          {hasCompletedFiles && jobId && (
            <DownloadSection files={conversionFiles} jobId={jobId} />
          )}
        </div>

        <footer className="mt-12 text-center text-sm text-gray-600">
          <p>
            Built with React, TypeScript, and Supabase. Backend powered by Python Flask.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
