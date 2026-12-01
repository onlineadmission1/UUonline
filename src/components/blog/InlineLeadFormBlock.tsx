import { useId, useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { COURSES_MAP } from '../../data/universityData';
import { DEFAULT_LEAD_FORM_CONFIG } from '../../utils/sanitize';

interface InlineLeadFormBlockProps {
  sourceBlogSlug: string;
  sourceBlogTitle?: string;
  sourceBlogUrl?: string;
  headline?: string;
  subtext?: string;
  buttonText?: string;
}

export function InlineLeadFormBlock({
  sourceBlogSlug,
  sourceBlogTitle,
  sourceBlogUrl,
  headline,
  subtext,
  buttonText,
}: InlineLeadFormBlockProps) {
  const formUid = useId();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [courseValue, setCourseValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const resolvedHeadline = headline?.trim() || DEFAULT_LEAD_FORM_CONFIG.headline;
  const resolvedSubtext =
    subtext !== undefined ? subtext.trim() : DEFAULT_LEAD_FORM_CONFIG.subtext;
  const resolvedButtonText = buttonText?.trim() || DEFAULT_LEAD_FORM_CONFIG.buttonText;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || fullName.trim().length < 2 || !/[a-zA-Z]/.test(fullName.trim())) {
      setErrorMsg('Please enter your valid full name.');
      return;
    }

    const rawDigits = phone.replace(/\D/g, '');
    const normalizedPhone =
      rawDigits.length === 12 && rawDigits.startsWith('91')
        ? rawDigits.slice(2)
        : rawDigits.length === 11 && rawDigits.startsWith('0')
          ? rawDigits.slice(1)
          : rawDigits;

    if (normalizedPhone.length === 10 && !/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (
      normalizedPhone.length < 10 ||
      normalizedPhone.length > 15 ||
      /(\d)\1{7,}/.test(normalizedPhone)
    ) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!courseValue) {
      setErrorMsg('Please select a course.');
      return;
    }

    const formattedMobile =
      normalizedPhone.length === 10 ? `+91-${normalizedPhone}` : `+${normalizedPhone}`;

    const resolvedBlogUrl =
      sourceBlogUrl ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}/blogs/${sourceBlogSlug}/`
        : `/blogs/${sourceBlogSlug}/`);
    const resolvedBlogTitle =
      sourceBlogTitle || (typeof document !== 'undefined' ? document.title : '');

    const messageParts = [
      resolvedBlogTitle ? `Blog: ${resolvedBlogTitle}` : '',
      sourceBlogSlug ? `Slug: ${sourceBlogSlug}` : '',
      resolvedBlogUrl ? `URL: ${resolvedBlogUrl}` : '',
    ].filter(Boolean);

    setSubmitting(true);
    try {
      const resp = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          phone: formattedMobile,
          course: COURSES_MAP[courseValue] || courseValue,
          city: 'Not specified',
          message: messageParts.join(' | ') || 'Website Blog Enquiry',
          website_source: 'Online Uttaranchal University (Blog)',
        }),
      });

      if (!resp.ok) {
        const errBody = (await resp.json().catch(() => null)) as { error?: string } | null;
        throw new Error(
          errBody?.error || 'Unable to submit enquiry. Please check your details and try again.'
        );
      }

      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={resolvedHeadline}
      className="my-10 relative overflow-hidden rounded-2xl bg-[#0d192e] text-white p-6 sm:p-8 shadow-lg"
    >
      {/* Subtle decorative circular accent matching design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#4a213b]/55"
      />

      {submitted ? (
        <div className="relative z-10 text-center py-4 space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-white">Enquiry Submitted Successfully</h3>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            Thank you for reaching out to Online Uttaranchal University. Our academic counsellor
            will contact you shortly with fee details and admission dates.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName('');
              setEmail('');
              setPhone('');
              setCourseValue('');
            }}
            className="text-sm font-semibold text-blue-300 hover:text-white hover:underline cursor-pointer"
          >
            Submit another enquiry
          </button>
        </div>
      ) : (
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
              {resolvedHeadline}
            </h3>
            {resolvedSubtext && (
              <p className="text-sm text-slate-300 mt-1.5">{resolvedSubtext}</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                id={`${formUid}-name`}
                aria-label="Your Name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Your Name *"
                className="w-full h-12 rounded-lg bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <input
                id={`${formUid}-phone`}
                aria-label="Phone Number"
                type="tel"
                inputMode="numeric"
                value={phone}
                maxLength={16}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/[^0-9+\s-]/g, ''));
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Phone Number *"
                className="w-full h-12 rounded-lg bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <input
                id={`${formUid}-email`}
                aria-label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Email Address *"
                className="w-full h-12 rounded-lg bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              <div className="relative">
                <select
                  id={`${formUid}-course`}
                  aria-label="Select Course"
                  value={courseValue}
                  onChange={(e) => {
                    setCourseValue(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full h-12 rounded-lg bg-white pl-4 pr-10 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer ${
                    courseValue ? 'text-slate-900' : 'text-slate-800'
                  }`}
                >
                  <option value="">Select Course *</option>
                  {Object.entries(COURSES_MAP).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-600 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-red-300 font-medium text-center">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-base font-bold transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
            >
              {submitting ? 'Submitting...' : resolvedButtonText}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
