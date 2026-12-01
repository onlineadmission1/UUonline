import { Pencil, Trash2 } from 'lucide-react';
import { COURSES_MAP } from '../../data/universityData';
import { DEFAULT_LEAD_FORM_CONFIG } from '../../utils/sanitize';

interface LeadCaptureCardPreviewProps {
  headline?: string;
  subtext?: string;
  buttonText?: string;
  onEdit?: () => void;
  onRemove?: () => void;
  compact?: boolean;
}

export function LeadCaptureCardPreview({
  headline,
  subtext,
  buttonText,
  onEdit,
  onRemove,
  compact = false,
}: LeadCaptureCardPreviewProps) {
  const resolvedHeadline = headline?.trim() || DEFAULT_LEAD_FORM_CONFIG.headline;
  const resolvedSubtext =
    subtext !== undefined ? subtext.trim() : DEFAULT_LEAD_FORM_CONFIG.subtext;
  const resolvedButtonText = buttonText?.trim() || DEFAULT_LEAD_FORM_CONFIG.buttonText;

  return (
    <div
      contentEditable={false}
      className={`relative overflow-hidden rounded-2xl bg-[#0d192e] text-white shadow-lg select-none ${
        compact ? 'my-4 p-5 sm:p-6' : 'my-6 p-6 sm:p-8'
      }`}
    >
      {/* Subtle decorative circle accent in top-right matching design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-10 w-52 h-52 rounded-full bg-[#4a213b]/55"
      />

      {/* Editor action controls when rendered inside RichTextEditor */}
      {(onEdit || onRemove) && (
        <div className="relative z-20 flex items-center justify-end gap-1.5 mb-2">
          <span className="mr-auto text-[10px] font-semibold uppercase tracking-wider text-slate-300/80 bg-white/10 px-2 py-0.5 rounded">
            Lead Capture Form Block
          </span>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-500/25 hover:bg-red-500/40 text-red-100 text-xs font-medium transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Remove
            </button>
          )}
        </div>
      )}

      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="text-center mb-5">
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {resolvedHeadline}
          </h3>
          {resolvedSubtext && (
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5">{resolvedSubtext}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pointer-events-none">
          <div className="h-11 rounded-lg bg-white px-3.5 flex items-center text-sm text-slate-400">
            Your Name *
          </div>
          <div className="h-11 rounded-lg bg-white px-3.5 flex items-center text-sm text-slate-400">
            Phone Number *
          </div>
          <div className="h-11 rounded-lg bg-white px-3.5 flex items-center text-sm text-slate-400">
            Email Address *
          </div>
          <div className="h-11 rounded-lg bg-white px-3.5 flex items-center justify-between text-sm text-slate-700">
            <span>Select Course *</span>
            <span className="text-slate-500 text-xs">
              ▾ ({Object.keys(COURSES_MAP).length})
            </span>
          </div>
        </div>

        <div className="mt-3.5 h-11 rounded-lg bg-[#dc2626] text-white font-bold text-sm sm:text-base flex items-center justify-center shadow-sm">
          {resolvedButtonText}
        </div>
      </div>
    </div>
  );
}
