import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Eye,
  FileText,
  HelpCircle,
  Highlighter,
  Image as ImageIcon,
  Indent,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Outdent,
  Palette,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  X,
} from 'lucide-react';
import {
  buildLeadFormMarker,
  DEFAULT_LEAD_FORM_CONFIG,
  hasLeadFormMarker,
  parseContentWithLeadForms,
  sanitizeHtmlContent,
  sanitizeUrl,
  stripHtmlToText,
  stripLeadFormMarkers,
  type ContentSegment,
} from '../../utils/sanitize';
import { LeadCaptureCardPreview } from '../blog/LeadCaptureCardPreview';
import { MediaPickerModal } from './MediaPickerModal';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  uid: string;
  publishedSlugs?: Array<{ title: string; slug: string }>;
  onInsertFaqClick?: () => void;
  onPreviewClick?: () => void;
}

const TEXT_COLORS = [
  { label: 'Default Dark', value: '#111827' },
  { label: 'UU Navy', value: '#064290' },
  { label: 'UU Crimson', value: '#c9001a' },
  { label: 'Sky Blue', value: '#0081cd' },
  { label: 'Emerald', value: '#047857' },
  { label: 'Amber', value: '#b45309' },
];

const HIGHLIGHT_COLORS = [
  { label: 'None', value: '#ffffff' },
  { label: 'Soft Yellow', value: '#fef08a' },
  { label: 'Soft Blue', value: '#dbeafe' },
  { label: 'Soft Red', value: '#fee2e2' },
  { label: 'Soft Green', value: '#dcfce7' },
];

interface EditableHtmlSegmentProps {
  html: string;
  segmentIndex: number;
  registerRef: (index: number, el: HTMLDivElement | null) => void;
  onFocusSegment: (index: number) => void;
  onSaveSelection: (index: number, el: HTMLDivElement) => void;
  onHtmlChange: (index: number, nextHtml: string) => void;
}

function EditableHtmlSegment({
  html,
  segmentIndex,
  registerRef,
  onFocusSegment,
  onSaveSelection,
  onHtmlChange,
}: EditableHtmlSegmentProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string | null>(null);

  useEffect(() => {
    registerRef(segmentIndex, elRef.current);
    return () => registerRef(segmentIndex, null);
  }, [registerRef, segmentIndex]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (lastEmittedRef.current !== null && html === lastEmittedRef.current) {
      return;
    }
    const clean = sanitizeHtmlContent(html || '');
    if (el.innerHTML !== clean) {
      el.innerHTML = clean || '<p><br></p>';
    }
    lastEmittedRef.current = clean;
  }, [html]);

  const emitIfChanged = () => {
    const el = elRef.current;
    if (!el) return;
    const clean = sanitizeHtmlContent(el.innerHTML);
    if (clean !== lastEmittedRef.current) {
      lastEmittedRef.current = clean;
      onHtmlChange(segmentIndex, clean);
    }
  };

  return (
    <div
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      onFocus={() => onFocusSegment(segmentIndex)}
      onInput={emitIfChanged}
      onBlur={() => {
        if (elRef.current) onSaveSelection(segmentIndex, elRef.current);
        emitIfChanged();
      }}
      onMouseUp={() => {
        if (elRef.current) onSaveSelection(segmentIndex, elRef.current);
      }}
      onKeyUp={() => {
        if (elRef.current) onSaveSelection(segmentIndex, elRef.current);
      }}
      className="min-h-[48px] text-sm text-slate-800 focus:outline-none leading-relaxed
        [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#064290] [&_h2]:mt-5 [&_h2]:mb-2
        [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:mt-4 [&_h3]:mb-1.5
        [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-slate-800 [&_h4]:mt-3 [&_h4]:mb-1
        [&_p]:mb-3
        [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3
        [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3
        [&_a]:text-[#0081cd] [&_a]:underline
        [&_blockquote]:border-l-4 [&_blockquote]:border-[#064290] [&_blockquote]:bg-slate-50 [&_blockquote]:px-3 [&_blockquote]:py-2 [&_blockquote]:italic [&_blockquote]:my-3
        [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:bg-[#064290] [&_th]:text-white [&_th]:p-2 [&_th]:border [&_th]:border-slate-300 [&_td]:p-2 [&_td]:border [&_td]:border-slate-300
        [&_img]:max-w-full [&_img]:rounded-md [&_img]:my-3"
    />
  );
}

export function RichTextEditor({
  value,
  onChange,
  uid,
  publishedSlugs = [],
  onInsertFaqClick,
  onPreviewClick,
}: RichTextEditorProps) {
  const segmentElsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const activeSegmentIndexRef = useRef<number>(0);
  const savedRangeRef = useRef<Range | null>(null);
  const leadHeadlineInputRef = useRef<HTMLInputElement>(null);

  const [sourceMode, setSourceMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLeadIndex, setEditingLeadIndex] = useState<number | null>(null);
  const [leadHeadline, setLeadHeadline] = useState('');
  const [leadSubtext, setLeadSubtext] = useState('');
  const [leadButtonText, setLeadButtonText] = useState('');
  const [colorMenu, setColorMenu] = useState<'text' | 'bg' | null>(null);

  const [activeBlock, setActiveBlock] = useState('P');
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkType, setLinkType] = useState<'internal' | 'external'>('internal');
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  const segments = useMemo(
    () => parseContentWithLeadForms(sanitizeHtmlContent(value || '')),
    [value]
  );

  const stats = useMemo(() => {
    const plain = stripHtmlToText(value || '');
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const headings = (value.match(/<h[234]\b/gi) || []).length;
    const hasLeadMarker = hasLeadFormMarker(value || '');
    return { words, headings, hasLeadMarker };
  }, [value]);

  useEffect(() => {
    if (!leadModalOpen) return;
    const timer = window.setTimeout(() => {
      leadHeadlineInputRef.current?.focus();
    }, 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLeadModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [leadModalOpen]);

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const serializeSegments = (segs: ContentSegment[]): string => {
    const parts = segs.map((seg) =>
      seg.type === 'html'
        ? seg.html
        : `<p>${escapeHtml(
            buildLeadFormMarker({
              headline: seg.headline,
              subtext: seg.subtext,
              buttonText: seg.buttonText,
            })
          )}</p>`
    );
    return sanitizeHtmlContent(parts.join('\n'));
  };

  const registerSegmentRef = useMemo(
    () => (index: number, el: HTMLDivElement | null) => {
      if (el) {
        segmentElsRef.current.set(index, el);
      } else {
        segmentElsRef.current.delete(index);
      }
    },
    []
  );

  const detectActiveBlock = (containerEl?: HTMLDivElement | null) => {
    const sel = window.getSelection();
    const root = containerEl || segmentElsRef.current.get(activeSegmentIndexRef.current);
    if (!sel || !sel.anchorNode || !root) return;
    let node: Node | null = sel.anchorNode;
    while (node && node !== root) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as HTMLElement).tagName.toUpperCase();
        if (['P', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'LI', 'TH', 'TD'].includes(tag)) {
          setActiveBlock(tag);
          return;
        }
      }
      node = node.parentNode;
    }
    setActiveBlock('P');
  };

  const handleFocusSegment = (index: number) => {
    activeSegmentIndexRef.current = index;
  };

  const saveSelection = (index?: number, containerEl?: HTMLDivElement) => {
    if (typeof index === 'number') {
      activeSegmentIndexRef.current = index;
    }
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    detectActiveBlock(containerEl);
  };

  const handleSegmentHtmlChange = (index: number, nextHtml: string) => {
    if (index >= segments.length) {
      const plain = stripHtmlToText(nextHtml);
      if (!plain && !/<(?:img|table)\b/i.test(nextHtml)) return;
      onChange(serializeSegments([...segments, { type: 'html', html: nextHtml }]));
      return;
    }
    const nextSegments = segments.map((seg, i) =>
      i === index && seg.type === 'html' ? { ...seg, html: nextHtml } : seg
    );
    onChange(serializeSegments(nextSegments));
  };

  const getActiveSegmentElement = (): { index: number; el: HTMLDivElement | null } => {
    const idx = activeSegmentIndexRef.current;
    const direct = segmentElsRef.current.get(idx);
    if (direct) return { index: idx, el: direct };
    const firstHtmlIdx = segments.findIndex((s) => s.type === 'html');
    const fallbackIdx = firstHtmlIdx >= 0 ? firstHtmlIdx : 0;
    return { index: fallbackIdx, el: segmentElsRef.current.get(fallbackIdx) || null };
  };

  const runCmd = (command: string, commandValue?: string) => {
    if (sourceMode) return;
    const { index, el } = getActiveSegmentElement();
    if (!el) return;
    el.focus();
    const range = savedRangeRef.current;
    if (range && el.contains(range.commonAncestorContainer)) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    document.execCommand(command, false, commandValue);
    handleSegmentHtmlChange(index, el.innerHTML);
    detectActiveBlock(el);
  };

  const insertHtmlAtCursor = (htmlSnippet: string) => {
    if (sourceMode) {
      onChange(sanitizeHtmlContent(`${value}\n${htmlSnippet}`));
      return;
    }
    const { index, el } = getActiveSegmentElement();
    const range = savedRangeRef.current;
    const isRangeInEditor = Boolean(el && range && el.contains(range.commonAncestorContainer));
    if (el && isRangeInEditor && range) {
      el.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
      const inserted = document.execCommand('insertHTML', false, htmlSnippet);
      if (inserted) {
        handleSegmentHtmlChange(index, el.innerHTML);
        return;
      }
    }
    onChange(sanitizeHtmlContent(`${value || ''}${htmlSnippet}`));
  };

  const handleInsertLink = () => {
    const safeHref = sanitizeUrl(linkUrl);
    if (!safeHref) return;
    const label = linkText.trim() || safeHref;
    const targetAttr =
      linkType === 'external' && safeHref.startsWith('http')
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
    insertHtmlAtCursor(`<a href="${escapeHtml(safeHref)}"${targetAttr}>${escapeHtml(label)}</a>`);
    setLinkDialogOpen(false);
    setLinkText('');
    setLinkUrl('');
  };

  const handleInsertTable = () => {
    const rows = Math.max(2, Math.min(10, tableRows));
    const cols = Math.max(2, Math.min(6, tableCols));
    const headerCells = Array.from({ length: cols }, (_, c) => `<th>Header ${c + 1}</th>`).join('');
    const bodyRows = Array.from({ length: rows - 1 }, () => {
      const cells = Array.from({ length: cols }, () => '<td>Cell</td>').join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    insertHtmlAtCursor(
      `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`
    );
    setTableDialogOpen(false);
  };

  const handleOpenLeadFormModal = (editIndex: number | null = null) => {
    saveSelection();
    setLinkDialogOpen(false);
    setTableDialogOpen(false);
    setEditingLeadIndex(editIndex);
    if (editIndex !== null && segments[editIndex]?.type === 'leadForm') {
      const existing = segments[editIndex];
      setLeadHeadline(existing.headline);
      setLeadSubtext(existing.subtext);
      setLeadButtonText(existing.buttonText);
    } else {
      setLeadHeadline('');
      setLeadSubtext('');
      setLeadButtonText('');
    }
    setLeadModalOpen(true);
  };

  const handleConfirmInsertLeadForm = () => {
    const nextConfig = {
      headline: leadHeadline.trim() || DEFAULT_LEAD_FORM_CONFIG.headline,
      subtext:
        editingLeadIndex !== null
          ? leadSubtext.trim()
          : leadSubtext.trim() || DEFAULT_LEAD_FORM_CONFIG.subtext,
      buttonText: leadButtonText.trim() || DEFAULT_LEAD_FORM_CONFIG.buttonText,
    };

    if (editingLeadIndex !== null && segments[editingLeadIndex]?.type === 'leadForm') {
      const nextSegments = segments.map((seg, i) =>
        i === editingLeadIndex ? { type: 'leadForm' as const, ...nextConfig } : seg
      );
      setLeadModalOpen(false);
      setEditingLeadIndex(null);
      onChange(serializeSegments(nextSegments));
      return;
    }

    const marker = buildLeadFormMarker(nextConfig);
    setLeadModalOpen(false);
    setEditingLeadIndex(null);
    insertHtmlAtCursor(`<p>${escapeHtml(marker)}</p><p><br></p>`);
  };

  const handleRemoveLeadFormAt = (targetIndex: number) => {
    const nextSegments = segments.filter((_, i) => i !== targetIndex);
    onChange(serializeSegments(nextSegments));
  };

  const handleRemoveLeadMarker = () => {
    onChange(sanitizeHtmlContent(stripLeadFormMarkers(value)));
  };

  const btnCls =
    'p-1.5 rounded-md text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-40';

  return (
    <div
      className={`border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs ${
        expanded ? 'fixed inset-4 z-50 flex flex-col shadow-2xl' : ''
      }`}
    >
      {/* Multi-row Editor Toolbar */}
      <div className="bg-slate-50/90 border-b border-slate-200 px-3 py-2 space-y-1.5">
        {/* Row 1: Undo/Redo, Heading Select, Basic Formatting, Color */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Undo"
            disabled={sourceMode}
            onClick={() => runCmd('undo')}
            className={btnCls}
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Redo"
            disabled={sourceMode}
            onClick={() => runCmd('redo')}
            className={btnCls}
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          <select
            aria-label="Block Format"
            disabled={sourceMode}
            value={['P', 'H2', 'H3', 'H4', 'BLOCKQUOTE'].includes(activeBlock) ? activeBlock : 'P'}
            onChange={(e) => runCmd('formatBlock', e.target.value)}
            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#064290] cursor-pointer"
          >
            <option value="P">Paragraph</option>
            <option value="H2">Heading 2 (H2)</option>
            <option value="H3">Heading 3 (H3)</option>
            <option value="H4">Heading 4 (H4)</option>
            <option value="BLOCKQUOTE">Blockquote</option>
          </select>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          <button
            type="button"
            title="Bold"
            disabled={sourceMode}
            onClick={() => runCmd('bold')}
            className={btnCls}
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Italic"
            disabled={sourceMode}
            onClick={() => runCmd('italic')}
            className={btnCls}
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Underline"
            disabled={sourceMode}
            onClick={() => runCmd('underline')}
            className={btnCls}
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Strikethrough"
            disabled={sourceMode}
            onClick={() => runCmd('strikeThrough')}
            className={btnCls}
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          {/* Text Color Picker */}
          <div className="relative">
            <button
              type="button"
              title="Text Color"
              disabled={sourceMode}
              onClick={() => {
                saveSelection();
                setColorMenu((p) => (p === 'text' ? null : 'text'));
              }}
              className={btnCls}
            >
              <Palette className="w-4 h-4" />
            </button>
            {colorMenu === 'text' && (
              <div className="absolute left-0 top-9 z-30 bg-white border border-slate-200 rounded-lg shadow-lg p-2 flex items-center gap-1.5">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => {
                      runCmd('foreColor', c.value);
                      setColorMenu(null);
                    }}
                    className="w-5 h-5 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Highlight Picker */}
          <div className="relative">
            <button
              type="button"
              title="Text Highlight"
              disabled={sourceMode}
              onClick={() => {
                saveSelection();
                setColorMenu((p) => (p === 'bg' ? null : 'bg'));
              }}
              className={btnCls}
            >
              <Highlighter className="w-4 h-4" />
            </button>
            {colorMenu === 'bg' && (
              <div className="absolute left-0 top-9 z-30 bg-white border border-slate-200 rounded-lg shadow-lg p-2 flex items-center gap-1.5">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => {
                      runCmd('hiliteColor', c.value);
                      setColorMenu(null);
                    }}
                    className="w-5 h-5 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Alignment, Lists, Indent, Blockquote */}
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-200/70">
          <button
            type="button"
            title="Align Left"
            disabled={sourceMode}
            onClick={() => runCmd('justifyLeft')}
            className={btnCls}
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Align Center"
            disabled={sourceMode}
            onClick={() => runCmd('justifyCenter')}
            className={btnCls}
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Align Right"
            disabled={sourceMode}
            onClick={() => runCmd('justifyRight')}
            className={btnCls}
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Justify"
            disabled={sourceMode}
            onClick={() => runCmd('justifyFull')}
            className={btnCls}
          >
            <AlignJustify className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          <button
            type="button"
            title="Bullet List"
            disabled={sourceMode}
            onClick={() => runCmd('insertUnorderedList')}
            className={btnCls}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            disabled={sourceMode}
            onClick={() => runCmd('insertOrderedList')}
            className={btnCls}
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Decrease Indent"
            disabled={sourceMode}
            onClick={() => runCmd('outdent')}
            className={btnCls}
          >
            <Outdent className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Increase Indent"
            disabled={sourceMode}
            onClick={() => runCmd('indent')}
            className={btnCls}
          >
            <Indent className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Blockquote"
            disabled={sourceMode}
            onClick={() => runCmd('formatBlock', 'BLOCKQUOTE')}
            className={btnCls}
          >
            <Quote className="w-4 h-4" />
          </button>
        </div>

        {/* Row 3: Link, Unlink, Image, Table, FAQ Block, Lead Form */}
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-200/70">
          <button
            type="button"
            title="Insert / Edit Link"
            onClick={() => {
              saveSelection();
              const selText = window.getSelection()?.toString() || '';
              setLinkText(selText);
              setLinkDialogOpen((p) => !p);
              setTableDialogOpen(false);
            }}
            className={btnCls}
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Remove Link"
            disabled={sourceMode}
            onClick={() => runCmd('unlink')}
            className={btnCls}
          >
            <Link2Off className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Insert Image from Media Library"
            onClick={() => {
              saveSelection();
              setMediaOpen(true);
            }}
            className={btnCls}
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Insert Table"
            onClick={() => {
              saveSelection();
              setTableDialogOpen((p) => !p);
              setLinkDialogOpen(false);
            }}
            className={btnCls}
          >
            <Table2 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-200 mx-1" />

          {onInsertFaqClick && (
            <button
              type="button"
              onClick={onInsertFaqClick}
              className="px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-200/80 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#064290]" />
              FAQ Block
            </button>
          )}

          <button
            type="button"
            onClick={() => handleOpenLeadFormModal(null)}
            title="Insert Lead Capture Form"
            className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              stats.hasLeadMarker
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                : 'text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-[#c9001a]" />
            Lead Form
          </button>
        </div>

        {/* Row 4: Source Mode, Fullscreen, Preview, Clear Formatting */}
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-200/70">
          <button
            type="button"
            title="Toggle HTML Source"
            onClick={() => setSourceMode((p) => !p)}
            className={`px-2 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
              sourceMode ? 'bg-[#064290] text-white' : 'text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <Code2 className="w-4 h-4" />
            HTML
          </button>
          <button
            type="button"
            title={expanded ? 'Exit Fullscreen' : 'Fullscreen Editor'}
            onClick={() => setExpanded((p) => !p)}
            className={btnCls}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {onPreviewClick && (
            <button
              type="button"
              title="Preview Article"
              onClick={onPreviewClick}
              className={btnCls}
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            title="Clear Formatting"
            disabled={sourceMode}
            onClick={() => runCmd('removeFormat')}
            className={btnCls}
          >
            <RemoveFormatting className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Link Popover */}
      {linkDialogOpen && (
        <div className="bg-[#f8faff] border-b border-slate-200 p-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Link Type</label>
            <select
              value={linkType}
              onChange={(e) => setLinkType(e.target.value as 'internal' | 'external')}
              className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
            >
              <option value="internal">Internal Link</option>
              <option value="external">External Link</option>
            </select>
          </div>

          {linkType === 'internal' && publishedSlugs.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Quick Internal Page
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) setLinkUrl(e.target.value);
                }}
                defaultValue=""
                className="h-8 rounded border border-slate-300 bg-white px-2 text-xs max-w-[180px]"
              >
                <option value="">Choose article/page...</option>
                <option value="/">Home Page (/)</option>
                <option value="/blogs/">All Blogs (/blogs/)</option>
                {publishedSlugs.map((item) => (
                  <option key={item.slug} value={`/blogs/${item.slug}/`}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Anchor Text</label>
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="e.g. Online MBA Program"
              className="w-full h-8 rounded border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">URL</label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder={linkType === 'internal' ? '/blogs/my-article/' : 'https://...'}
              className="w-full h-8 rounded border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>

          <button
            type="button"
            onClick={handleInsertLink}
            className="h-8 px-3 rounded bg-[#064290] text-white text-xs font-semibold cursor-pointer"
          >
            Insert Link
          </button>
        </div>
      )}

      {/* Inline Table Popover */}
      {tableDialogOpen && (
        <div className="bg-[#f8faff] border-b border-slate-200 p-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Rows</label>
            <input
              type="number"
              min={2}
              max={10}
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value))}
              className="w-20 h-8 rounded border border-slate-300 bg-white px-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Columns</label>
            <input
              type="number"
              min={2}
              max={6}
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value))}
              className="w-20 h-8 rounded border border-slate-300 bg-white px-2 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleInsertTable}
            className="h-8 px-3 rounded bg-[#064290] text-white text-xs font-semibold cursor-pointer"
          >
            Insert Table
          </button>
        </div>
      )}

      {/* Active Lead Form Placement Strip */}
      {stats.hasLeadMarker && (
        <div className="bg-blue-50/80 border-b border-blue-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#064290]">
          <span>
            <strong>Lead Capture Form</strong> is embedded inside the article content and saves
            enquiries directly to your Supabase Leads Database.
          </span>
          <button
            type="button"
            onClick={handleRemoveLeadMarker}
            className="text-xs font-semibold text-[#c9001a] hover:underline cursor-pointer"
          >
            Remove Inline Form(s)
          </button>
        </div>
      )}

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={expanded ? 24 : 18}
          className={`w-full p-4 font-mono text-xs text-slate-800 focus:outline-none ${
            expanded ? 'flex-1 resize-none' : 'resize-y'
          }`}
          placeholder="<h2>Section Heading</h2><p>Write article HTML...</p>"
        />
      ) : (
        <div
          className={`${
            expanded ? 'flex-1' : 'min-h-[380px] max-h-[680px]'
          } overflow-y-auto p-5 space-y-2`}
        >
          {segments.map((seg, idx) =>
            seg.type === 'html' ? (
              <EditableHtmlSegment
                key={`html-${idx}`}
                html={seg.html}
                segmentIndex={idx}
                registerRef={registerSegmentRef}
                onFocusSegment={handleFocusSegment}
                onSaveSelection={saveSelection}
                onHtmlChange={handleSegmentHtmlChange}
              />
            ) : (
              <LeadCaptureCardPreview
                key={`lead-${idx}`}
                headline={seg.headline}
                subtext={seg.subtext}
                buttonText={seg.buttonText}
                compact
                onEdit={() => handleOpenLeadFormModal(idx)}
                onRemove={() => handleRemoveLeadFormAt(idx)}
              />
            )
          )}

          {segments[segments.length - 1]?.type === 'leadForm' && (
            <EditableHtmlSegment
              key={`html-trailing-${segments.length}`}
              html="<p><br></p>"
              segmentIndex={segments.length}
              registerRef={registerSegmentRef}
              onFocusSegment={handleFocusSegment}
              onSaveSelection={saveSelection}
              onHtmlChange={handleSegmentHtmlChange}
            />
          )}
        </div>
      )}

      {/* Editor Status Footer Bar matching reference */}
      <div className="bg-slate-50 border-t border-slate-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-mono lowercase font-semibold text-slate-600">{activeBlock}</span>
        <span>Use H2/H3/H4 headings to auto-build Table of Contents</span>
        <span className="font-medium text-slate-700">{stats.words} words</span>
      </div>

      <MediaPickerModal
        isOpen={mediaOpen}
        uid={uid}
        onClose={() => setMediaOpen(false)}
        onSelect={(url, alt) => {
          const safe = sanitizeUrl(url);
          if (safe) {
            insertHtmlAtCursor(`<img src="${escapeHtml(safe)}" alt="${escapeHtml(alt)}" />`);
          }
        }}
      />

      {/* Insert / Edit Lead Capture Form Modal */}
      {leadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="insert-lead-form-title"
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLeadModalOpen(false);
              setEditingLeadIndex(null);
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 relative">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h3 id="insert-lead-form-title" className="text-xl font-semibold text-slate-900">
                {editingLeadIndex !== null ? 'Edit Lead Capture Form' : 'Insert Lead Capture Form'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setLeadModalOpen(false);
                  setEditingLeadIndex(null);
                }}
                className="p-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="lead-modal-headline"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Form Headline
                </label>
                <input
                  ref={leadHeadlineInputRef}
                  id="lead-modal-headline"
                  type="text"
                  maxLength={140}
                  value={leadHeadline}
                  onChange={(e) => setLeadHeadline(e.target.value)}
                  placeholder={DEFAULT_LEAD_FORM_CONFIG.headline}
                  className="w-full h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-modal-subtext"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Subtext (Optional)
                </label>
                <input
                  id="lead-modal-subtext"
                  type="text"
                  maxLength={240}
                  value={leadSubtext}
                  onChange={(e) => setLeadSubtext(e.target.value)}
                  placeholder={DEFAULT_LEAD_FORM_CONFIG.subtext}
                  className="w-full h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-modal-btn"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Button Text
                </label>
                <input
                  id="lead-modal-btn"
                  type="text"
                  maxLength={60}
                  value={leadButtonText}
                  onChange={(e) => setLeadButtonText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleConfirmInsertLeadForm();
                    }
                  }}
                  placeholder={DEFAULT_LEAD_FORM_CONFIG.buttonText}
                  className="w-full h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0066FF] focus:ring-2 focus:ring-[#0066FF]/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setLeadModalOpen(false);
                    setEditingLeadIndex(null);
                  }}
                  className="h-10 px-5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInsertLeadForm}
                  className="h-10 px-5 rounded-lg bg-[#0066FF] hover:bg-[#0052cc] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
                >
                  {editingLeadIndex !== null ? 'Update Form' : 'Insert Form'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
