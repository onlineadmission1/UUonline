import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BadgeCheck, CheckCircle2, ChevronDown, Lock, ShieldCheck, X } from 'lucide-react';
import {
  COUNTRIES_LIST,
  COURSES_MAP,
  INDIA_STATES,
  PARTNER_DETAILS,
} from '../data/universityData';

export type ModalSource = 'applyModal' | 'callModal' | 'whatsappModal';

interface LeadModalProps {
  isOpen: boolean;
  sourceEvent: ModalSource;
  preselectedCourse?: string;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  state?: string;
  course?: string;
}

export function LeadModal({
  isOpen,
  sourceEvent,
  preselectedCourse,
  onClose,
}: LeadModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('101');
  const [stateValue, setStateValue] = useState('');
  const [courseValue, setCourseValue] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedCountry =
    COUNTRIES_LIST.find((c) => c.id === selectedCountryId) ?? COUNTRIES_LIST[0];
  const isIndia = selectedCountryId === '101';

  useEffect(() => {
    if (isOpen && preselectedCourse) {
      const matchedEntry = Object.entries(COURSES_MAP).find(
        ([, label]) => label.toLowerCase() === preselectedCourse.toLowerCase()
      );
      if (matchedEntry) {
        setCourseValue(matchedEntry[0]);
      }
    }
  }, [isOpen, preselectedCourse]);

  const handleResetAndClose = useCallback(() => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setPhone('');
    setStateValue('');
    setCourseValue('');
    setErrors({});
    setSubmitError('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetAndClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleResetAndClose]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const fullDigits = `${selectedCountry.phonecode}${phoneDigits}`.replace(/\D/g, '');

    if (trimmedName.length < 2 || !/[a-zA-Z]/.test(trimmedName)) {
      nextErrors.name = 'Please enter a valid full name';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Valid email is required';
    }
    if (!phoneDigits) {
      nextErrors.phone = 'Number is required';
    } else if (isIndia) {
      if (!/^[6-9]\d{9}$/.test(phoneDigits) || /(\d)\1{7,}/.test(phoneDigits)) {
        nextErrors.phone = 'Enter valid 10-digit Indian mobile number';
      }
    } else if (
      phoneDigits.length < 6 ||
      fullDigits.length < 10 ||
      fullDigits.length > 15 ||
      /(\d)\1{7,}/.test(phoneDigits)
    ) {
      nextErrors.phone = 'Enter a valid phone number (10-15 digits with country code)';
    }
    if (!selectedCountryId) nextErrors.country = 'Country is required';
    if (!stateValue.trim() || stateValue.trim().length < 2) {
      nextErrors.state = isIndia ? 'State is required' : 'State / Province is required';
    }
    if (!courseValue) nextErrors.course = 'Course is required';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCountryChange = (nextId: string) => {
    const wasIndia = selectedCountryId === '101';
    const nextIsIndia = nextId === '101';
    setSelectedCountryId(nextId);
    if (wasIndia !== nextIsIndia) {
      setStateValue('');
    }
    setErrors((prev) => ({ ...prev, country: undefined, state: undefined, phone: undefined }));
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    const params = new URLSearchParams(window.location.search);
    const utmCampaign = params.get('source_campaign') || params.get('utm_campaign') || '';
    const courseLabel = COURSES_MAP[courseValue] || courseValue;
    const messageParts = [
      `Source: ${sourceEvent}`,
      `Country: ${selectedCountry.name}`,
      `State: ${stateValue.trim()}`,
      `Page: ${window.location.pathname}`,
      utmCampaign ? `Campaign: ${utmCampaign}` : '',
    ].filter(Boolean);

    try {
      const resp = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: `+${selectedCountry.phonecode}-${phone.trim()}`,
          course: courseLabel,
          city: `${stateValue.trim()}, ${selectedCountry.name}`,
          message: messageParts.join(' | '),
          website_source: 'Online Uttaranchal University',
        }),
      });

      if (!resp.ok) {
        const errBody = (await resp.json().catch(() => null)) as { error?: string } | null;
        throw new Error(
          errBody?.error || 'Could not submit your enquiry right now. Please try again.'
        );
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not submit your enquiry right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="bg-white relative w-full max-w-lg rounded-lg border border-gray-200 p-4 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close"
          className="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 cursor-pointer p-1"
        >
          <X className="size-4 text-gray-600" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 id="modal-title" className="text-xl font-bold text-gray-900">
              Thank You for Enquiring!
            </h3>
            <p className="text-sm text-gray-600 max-w-sm mx-auto">
              Your enquiry for Online Uttaranchal University (
              {COURSES_MAP[courseValue] || 'Program'}) has been received. Our admission counsellor
              will reach out shortly.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {sourceEvent === 'whatsappModal' && (
                <a
                  href={`https://wa.me/${PARTNER_DETAILS.whatsappNumber}?text=${encodeURIComponent(
                    `Hello, I am enquiring from Online Uttaranchal University for ${COURSES_MAP[courseValue] || 'Program'}. Name: ${name.trim()}, Phone: +${selectedCountry.phonecode}-${phone.trim()}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-md bg-[#25D366] text-white text-sm font-medium hover:opacity-90"
                >
                  Continue to WhatsApp
                </a>
              )}
              {sourceEvent === 'callModal' && PARTNER_DETAILS.contactNumber && (
                <a
                  href={`tel:+91${PARTNER_DETAILS.contactNumber}`}
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-md bg-emerald-600 text-white text-sm font-medium hover:opacity-90"
                >
                  Call +91 {PARTNER_DETAILS.contactNumber}
                </a>
              )}
              <button
                type="button"
                onClick={handleResetAndClose}
                className="btn-primary px-6 py-2.5 rounded-md"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-0 text-center mb-4">
              <h3 id="modal-title" className="text-primary text-lg font-semibold flex items-center gap-2">
                Avail No Cost EMI&apos;s
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold text-base border border-amber-300">
                  ₹
                </span>
              </h3>
              <p className="text-gray-600 text-sm">
                {sourceEvent === 'whatsappModal'
                  ? 'Chat with admission counsellor'
                  : 'Speak to an admission counsellor'}
              </p>
              <div className="flex items-center gap-3 text-xs font-medium mt-2 text-emerald-600">
                <span className="flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" /> Online Exam
                </span>
                <span className="flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" /> 100% Placement Assistance
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="w-full space-y-3" noValidate>
              <div>
                <label htmlFor="fullName" className="text-gray-600 text-xs block mb-1">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    if (submitError) setSubmitError('');
                  }}
                  placeholder="ex: John Doe"
                  className="w-full h-9 rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:border-primary"
                />
                {errors.name && <p className="text-red-600 text-xs mt-0.5">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="emailAdd" className="text-gray-600 text-xs block mb-1">
                  Email
                </label>
                <input
                  id="emailAdd"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    if (submitError) setSubmitError('');
                  }}
                  placeholder="ex: john.doe@example.com"
                  className="w-full h-9 rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:border-primary"
                />
                {errors.email && <p className="text-red-600 text-xs mt-0.5">{errors.email}</p>}
              </div>

              <div className="relative pb-4">
                <label htmlFor="contactno" className="text-gray-600 text-xs block mb-1">
                  Phone
                </label>
                <div className="flex items-center">
                  <div className="relative">
                    <select
                      aria-label="Country code"
                      value={selectedCountryId}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="h-9 border border-gray-300 rounded-l-md bg-gray-50 pl-2 pr-6 text-xs font-medium appearance-none cursor-pointer focus:outline-none"
                    >
                      {COUNTRIES_LIST.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.iso2} +{c.phonecode}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 text-gray-500 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <input
                    id="contactno"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    maxLength={selectedCountry.phonecode === '91' ? 10 : 14}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^0-9]/g, '');
                      setPhone(digits);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      if (submitError) setSubmitError('');
                    }}
                    placeholder="ex: 9876543210"
                    className="w-full h-9 rounded-r-md border border-l-0 border-gray-300 px-3 py-1 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <span
                  className="bg-green-500 px-1.5 py-0.5 rounded-b text-white absolute bottom-0 right-3 flex items-center gap-0.5"
                  style={{ fontSize: '10px' }}
                >
                  <ShieldCheck size={12} /> We don&apos;t spam
                </span>
                {errors.phone && (
                  <p className="text-red-600 text-xs mt-0.5">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="country" className="text-gray-600 text-xs block mb-1">
                  Country
                </label>
                <select
                  id="country"
                  value={selectedCountryId}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full h-9 border border-gray-300 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:border-primary"
                >
                  <option value="">Choose</option>
                  {COUNTRIES_LIST.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="state" className="text-gray-600 text-xs block mb-1">
                  {isIndia ? 'State' : 'State / Province'}
                </label>
                {isIndia ? (
                  <select
                    id="state"
                    value={stateValue}
                    onChange={(e) => {
                      setStateValue(e.target.value);
                      if (errors.state) setErrors((prev) => ({ ...prev, state: undefined }));
                      if (submitError) setSubmitError('');
                    }}
                    className="w-full h-9 border border-gray-300 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:border-primary"
                  >
                    <option value="">Choose</option>
                    {INDIA_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="state"
                    type="text"
                    value={stateValue}
                    onChange={(e) => {
                      setStateValue(e.target.value);
                      if (errors.state) setErrors((prev) => ({ ...prev, state: undefined }));
                      if (submitError) setSubmitError('');
                    }}
                    placeholder="Enter state or province"
                    className="w-full h-9 rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:border-primary"
                  />
                )}
                {errors.state && <p className="text-red-600 text-xs mt-0.5">{errors.state}</p>}
              </div>

              <div>
                <label htmlFor="course" className="text-gray-600 text-xs block mb-1">
                  Course
                </label>
                <select
                  id="course"
                  value={courseValue}
                  onChange={(e) => {
                    setCourseValue(e.target.value);
                    if (errors.course) setErrors((prev) => ({ ...prev, course: undefined }));
                    if (submitError) setSubmitError('');
                  }}
                  className="w-full h-9 border border-gray-300 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:border-primary"
                >
                  <option value="">Choose</option>
                  {Object.entries(COURSES_MAP).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                {errors.course && <p className="text-red-600 text-xs mt-0.5">{errors.course}</p>}
              </div>

              <p className="text-xs flex items-center justify-center gap-1 my-3 text-primary">
                <Lock className="w-3 h-3" /> Your personal information is secure with us
              </p>

              {submitError && (
                <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 text-center">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 rounded-md btn-primary disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Submitting...'
                  : sourceEvent === 'whatsappModal'
                    ? 'Chat with us'
                    : 'Submit'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
