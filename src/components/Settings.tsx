import { Settings as SettingsIcon } from 'lucide-react';
import { ConversionSettings } from '../types';

interface SettingsProps {
  settings: ConversionSettings;
  onSettingsChange: (settings: ConversionSettings) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function Settings({
  settings,
  onSettingsChange,
  isOpen,
  onToggle,
}: SettingsProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Conversion Settings</h3>
        </div>
        <svg
          className={`w-5 h-5 text-gray-600 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="p-4 pt-0 space-y-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">
                Table Detection
              </label>
              <p className="text-sm text-gray-600">
                Automatically detect and convert tables
              </p>
            </div>
            <button
              onClick={() =>
                onSettingsChange({
                  ...settings,
                  tableDetection: !settings.tableDetection,
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.tableDetection ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.tableDetection ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">
                Heading Detection
              </label>
              <p className="text-sm text-gray-600">
                Auto-detect document headings
              </p>
            </div>
            <button
              onClick={() =>
                onSettingsChange({
                  ...settings,
                  headingDetection: !settings.headingDetection,
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.headingDetection ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.headingDetection ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="font-medium text-gray-900 block mb-2">
              Heading Style
            </label>
            <select
              value={settings.headingStyle}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  headingStyle: e.target.value as 'atx' | 'setext',
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="atx">ATX Style (# Heading)</option>
              <option value="setext">Setext Style (Underlined)</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
