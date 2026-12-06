import { useEffect, useState } from 'react';
import { Check, Image as ImageIcon, Link2, Upload, X } from 'lucide-react';
import {
  fetchMediaAssets,
  PRESET_UNIVERSITY_IMAGES,
  registerMediaUrl,
  uploadMediaFile,
} from '../../services/cmsService';
import type { MediaAsset } from '../../types/cms';
import { sanitizeUrl } from '../../utils/sanitize';

interface MediaPickerModalProps {
  isOpen: boolean;
  uid: string;
  onSelect: (url: string, altText: string) => void;
  onClose: () => void;
}

export function MediaPickerModal({ isOpen, uid, onSelect, onClose }: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [altInput, setAltInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setErrorMsg('');
    fetchMediaAssets()
      .then(setAssets)
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : 'Failed to load media'))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const created = await uploadMediaFile(file, altInput || file.name, uid);
      setAssets((prev) => [created, ...prev]);
      onSelect(created.url, created.altText);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddExternalUrl = async () => {
    setErrorMsg('');
    const safe = sanitizeUrl(urlInput);
    if (!safe) {
      setErrorMsg('Enter a valid https:// or / relative image URL.');
      return;
    }
    setUploading(true);
    try {
      const created = await registerMediaUrl(
        {
          name: altInput || 'Linked Image',
          url: safe,
          altText: altInput || 'Online Uttaranchal University Image',
        },
        uid
      );
      setAssets((prev) => [created, ...prev]);
      onSelect(created.url, created.altText);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save image URL.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select or Upload Media"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-gray-200 shadow-xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#064290]" />
            Media Library
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Media Picker"
            className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          {/* Upload & External URL Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#f8faff] border border-gray-200 rounded-lg p-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700">
                Upload Image (PNG, JPG, WEBP, max 5MB)
              </label>
              <input
                type="text"
                value={altInput}
                onChange={(e) => setAltInput(e.target.value)}
                placeholder="Image Alt Text (recommended for SEO)"
                className="w-full h-9 rounded-md border border-gray-300 bg-white px-3 text-xs focus:outline-none focus:border-[#064290]"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Choose Image File'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  disabled={uploading}
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700">
                Or Use Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/banner.webp"
                  className="flex-1 h-9 rounded-md border border-gray-300 bg-white px-3 text-xs focus:outline-none focus:border-[#064290]"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleAddExternalUrl}
                  className="h-9 px-3 rounded-md bg-[#c9001a] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Use URL
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Uploaded Media Assets */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2.5">Uploaded Media Assets</h3>
            {loading ? (
              <p className="text-xs text-gray-500">Loading media library...</p>
            ) : assets.length === 0 ? (
              <p className="text-xs text-gray-500">No uploaded media yet. Upload a file or choose a university image below.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {assets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset.url, asset.altText || asset.name);
                      onClose();
                    }}
                    className="group text-left border border-gray-200 rounded-lg overflow-hidden hover:border-[#064290] transition-colors bg-white cursor-pointer"
                  >
                    <div className="aspect-video bg-gray-100 overflow-hidden">
                      <img
                        src={sanitizeUrl(
                          asset.url,
                          '/assets/images/1762863791689_Uttaranchal_University.webp'
                        )}
                        alt={asset.altText || asset.name}
                        onError={(e) => {
                          if (e.currentTarget.dataset.fallbackApplied === '1') return;
                          e.currentTarget.dataset.fallbackApplied = '1';
                          e.currentTarget.src =
                            '/assets/images/1762863791689_Uttaranchal_University.webp';
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-gray-700 truncate">
                        {asset.name}
                      </span>
                      <Check className="w-3.5 h-3.5 text-[#064290] opacity-0 group-hover:opacity-100 shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Preset University Images */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2.5">Official University Images</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {PRESET_UNIVERSITY_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    onSelect(preset.url, preset.altText);
                    onClose();
                  }}
                  className="group text-left border border-gray-200 rounded-lg overflow-hidden hover:border-[#064290] transition-colors bg-white cursor-pointer"
                >
                  <div className="aspect-video bg-gray-100 overflow-hidden">
                    <img src={preset.url} alt={preset.altText} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-gray-700 truncate">
                      {preset.name}
                    </span>
                    <Check className="w-3.5 h-3.5 text-[#064290] opacity-0 group-hover:opacity-100 shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
