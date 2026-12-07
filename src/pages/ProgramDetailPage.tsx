import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  IndianRupee,
  Laptop,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import type { ModalSource } from '../components/LeadModal';
import { Navbar } from '../components/Navbar';
import { getProgramDetailBySlug, PROGRAM_DETAILS_LIST } from '../data/programDetailsData';
import {
  ADMISSION_STEPS_DATA,
  CERTIFICATE_DATA,
  COMPANY_LOGOS_DATA,
  COUNTRIES_LIST,
  INDIA_STATES,
} from '../data/universityData';
import { applyDefaultSiteSeo } from '../utils/seo';

interface ProgramDetailPageProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

export function ProgramDetailPage({ onOpenModal }: ProgramDetailPageProps) {
  const { programSlug } = useParams<{ programSlug: string }>();
  const navigate = useNavigate();
  const resolved = getProgramDetailBySlug(programSlug);

  const [openSemesterIdx, setOpenSemesterIdx] = useState<number>(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // Embedded Program Enquiry Form State (saves directly to Supabase via /api/leads)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('101');
  const [stateValue, setStateValue] = useState('');
  const [specializationValue, setSpecializationValue] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedCountry =
    COUNTRIES_LIST.find((c) => c.id === selectedCountryId) ?? COUNTRIES_LIST[0];
  const isIndia = selectedCountryId === '101';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setOpenSemesterIdx(0);
    setOpenFaqIdx(0);
    setSubmitted(false);
    setFormError('');
    setSpecializationValue('');
  }, [programSlug]);

  useEffect(() => {
    if (!resolved) {
      applyDefaultSiteSeo({
        title: 'Program Not Found | Online Uttaranchal University',
        description: 'Explore UGC-entitled online degree programs from Uttaranchal University.',
        noindex: true,
      });
      return;
    }
    applyDefaultSiteSeo({
      title: `${resolved.spec.headline} – Fees, Syllabus & Eligibility | Online Uttaranchal University`,
      description: `${resolved.spec.tagline} Duration: ${resolved.spec.durationLabel}, Fees: ${resolved.spec.totalFee}. Apply online today.`,
    });
  }, [resolved]);

  if (!resolved) {
    return (
      <div className="theme-uu font-poppins min-h-screen flex flex-col bg-[#f8f9fb] text-gray-900">
        <Navbar onOpenModal={onOpenModal} />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-lg w-full bg-white border border-gray-200 rounded-xl p-8 text-center shadow-xs space-y-4">
            <p className="text-sm font-bold uppercase tracking-wider text-[#c9001a]">
              Program Not Found
            </p>
            <h1 className="text-2xl font-bold text-gray-900">Explore Our Official Online Degrees</h1>
            <p className="text-sm text-gray-600">
              Choose one of our UGC-entitled online programs below to view full syllabus, fees,
              eligibility, and degree details.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              {PROGRAM_DETAILS_LIST.map((p) => (
                <Link
                  key={p.slug}
                  to={`/programs/${p.slug}/`}
                  className="px-4 py-2 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors"
                >
                  Online {p.shortCode}
                </Link>
              ))}
            </div>
          </div>
        </main>
        <Footer onOpenModal={onOpenModal} />
      </div>
    );
  }

  const { spec, card } = resolved;
  const otherPrograms = PROGRAM_DETAILS_LIST.filter((p) => p.slug !== spec.slug);

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const fullDigits = `${selectedCountry.phonecode}${phoneDigits}`.replace(/\D/g, '');

    if (trimmedName.length < 2 || !/[a-zA-Z]/.test(trimmedName)) {
      setFormError('Please enter your valid full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (isIndia) {
      if (!/^[6-9]\d{9}$/.test(phoneDigits) || /(\d)\1{7,}/.test(phoneDigits)) {
        setFormError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
    } else if (
      phoneDigits.length < 6 ||
      fullDigits.length < 10 ||
      fullDigits.length > 15 ||
      /(\d)\1{7,}/.test(phoneDigits)
    ) {
      setFormError('Please enter a valid phone number (10–15 digits with country code).');
      return;
    }
    if (!stateValue.trim() || stateValue.trim().length < 2) {
      setFormError(isIndia ? 'Please select your state.' : 'Please enter your state or province.');
      return;
    }

    setIsSubmitting(true);
    const params = new URLSearchParams(window.location.search);
    const utmCampaign = params.get('source_campaign') || params.get('utm_campaign') || '';
    const messageParts = [
      `Source: Program Detail Page (Online ${spec.shortCode})`,
      specializationValue ? `Specialization: ${specializationValue}` : '',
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
          name: trimmedName,
          email: trimmedEmail,
          phone: `+${selectedCountry.phonecode}-${phoneDigits}`,
          course: spec.shortCode,
          city: `${stateValue.trim()}, ${selectedCountry.name}`,
          message: messageParts.join(' | '),
          website_source: `Online Uttaranchal University (${spec.shortCode})`,
        }),
      });

      if (!resp.ok) {
        const errBody = (await resp.json().catch(() => null)) as { error?: string } | null;
        throw new Error(
          errBody?.error || 'Could not submit your enquiry right now. Please try again.'
        );
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setStateValue('');
      setSpecializationValue('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not submit your enquiry right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="theme-uu font-poppins min-h-screen bg-white text-gray-900">
      <Navbar onOpenModal={onOpenModal} />

      <main>
        {/* Breadcrumb Bar */}
        <div className="bg-[#f4f7fb] border-b border-gray-200">
          <div className="container py-3 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-gray-600">
            <Link to="/" className="hover:text-[#0081cd] font-medium">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setTimeout(() => {
                  document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }}
              className="hover:text-[#0081cd] font-medium cursor-pointer"
            >
              Programs
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[#064290] font-semibold truncate">{spec.headline}</span>
          </div>
        </div>

        {/* Official Style Program Hero + Embedded Supabase Lead Capture Form */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#06295d] via-[#064290] to-[#0b58b4] text-white py-10 lg:py-14">
          <img
            src="/src/assets/images/uttaranchal_campus_aerial.webp"
            alt="Uttaranchal University Dehradun Campus"
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />

          <div className="container relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Program Hero Details */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-300" />
                    UGC-DEB Entitled
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
                    <Award className="w-3.5 h-3.5 text-amber-300" />
                    NAAC A+ Grade
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c9001a] text-xs font-semibold text-white">
                    {spec.level}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-white">
                    {spec.headline}
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed max-w-2xl">
                    {spec.tagline}
                  </p>
                </div>

                {/* 4 Key Quick Facts Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
                      <CalendarClock className="w-3.5 h-3.5" /> Duration
                    </div>
                    <p className="mt-1 text-sm sm:text-base font-bold text-white">
                      {spec.durationLabel}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
                      <IndianRupee className="w-3.5 h-3.5" /> Total Fees
                    </div>
                    <p className="mt-1 text-sm sm:text-base font-bold text-white">
                      {spec.totalFee}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
                      <BookOpen className="w-3.5 h-3.5" /> Credits
                    </div>
                    <p className="mt-1 text-sm sm:text-base font-bold text-white">{spec.credits}</p>
                  </div>
                  <div className="rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
                      <Laptop className="w-3.5 h-3.5" /> Mode
                    </div>
                    <p className="mt-1 text-sm sm:text-base font-bold text-white">100% Online</p>
                  </div>
                </div>

                {/* Program Visual + Degree Certificate Preview Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white/10 border border-white/20 rounded-xl p-3.5">
                  <div className="sm:col-span-7 overflow-hidden rounded-lg bg-white/95">
                    <img
                      src={card.courseImg}
                      alt={spec.headline}
                      referrerPolicy="no-referrer"
                      className="w-full h-44 sm:h-48 object-cover"
                    />
                  </div>
                  <div className="sm:col-span-5 flex flex-col items-center text-center space-y-2">
                    <a
                      href="#sample-degree"
                      className="block rounded-lg overflow-hidden border border-white/30 bg-white p-1.5 shadow-md hover:scale-[1.02] transition-transform"
                    >
                      <img
                        src={CERTIFICATE_DATA.certificateImg}
                        alt={`Sample Degree Certificate for ${spec.headline}`}
                        referrerPolicy="no-referrer"
                        className="h-32 w-auto object-contain mx-auto"
                      />
                    </a>
                    <span className="text-[11px] font-medium text-blue-100">
                      UGC-Recognized Degree Certificate
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenModal('applyModal', spec.shortCode)}
                    className="px-6 py-3 rounded-md bg-[#c9001a] hover:bg-[#a60015] text-white text-sm font-bold uppercase tracking-wide shadow-md transition-colors cursor-pointer"
                  >
                    Apply Now / Download Brochure
                  </button>
                  <a
                    href="#curriculum"
                    className="px-6 py-3 rounded-md bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold transition-colors"
                  >
                    View Semester Syllabus
                  </a>
                </div>
              </div>

              {/* Right Official Admission Enquiry Form -> Saves to Supabase leads table */}
              <div className="lg:col-span-5">
                <div className="bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-200 p-5 sm:p-6">
                  {submitted ? (
                    <div className="py-8 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900">
                        Thank You for Enquiring!
                      </h2>
                      <p className="text-sm text-gray-600">
                        Your enquiry for <strong>{spec.headline}</strong> has been saved. Our
                        admission counsellor will call you shortly with the detailed brochure &amp;
                        scholarship options.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="px-6 py-2.5 rounded-md bg-[#064290] text-white text-sm font-semibold hover:bg-[#0081cd] transition-colors cursor-pointer"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-center mb-4 pb-3 border-b border-gray-100">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#c9001a] bg-red-50 px-2.5 py-0.5 rounded-full">
                          <Sparkles className="w-3 h-3" /> Admissions Open Jan 2027
                        </span>
                        <h2 className="mt-2 text-lg sm:text-xl font-bold text-[#064290]">
                          Enquire for Online {spec.shortCode}
                        </h2>
                        <p className="text-xs text-gray-600 mt-0.5">{spec.emiNote}</p>
                      </div>

                      <form onSubmit={handleLeadSubmit} className="space-y-3" noValidate>
                        <div>
                          <label
                            htmlFor="prog-lead-name"
                            className="block text-xs font-medium text-gray-700 mb-1"
                          >
                            Full Name *
                          </label>
                          <input
                            id="prog-lead-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#0081cd]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="prog-lead-email"
                            className="block text-xs font-medium text-gray-700 mb-1"
                          >
                            Email Address *
                          </label>
                          <input
                            id="prog-lead-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#0081cd]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="prog-lead-phone"
                            className="block text-xs font-medium text-gray-700 mb-1"
                          >
                            Mobile Number *
                          </label>
                          <div className="flex items-center">
                            <select
                              aria-label="Country code"
                              value={selectedCountryId}
                              onChange={(e) => {
                                setSelectedCountryId(e.target.value);
                                setStateValue('');
                              }}
                              className="h-9 border border-gray-300 rounded-l-md bg-gray-50 px-2 text-xs font-medium focus:outline-none"
                            >
                              {COUNTRIES_LIST.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.iso2} +{c.phonecode}
                                </option>
                              ))}
                            </select>
                            <input
                              id="prog-lead-phone"
                              type="tel"
                              inputMode="numeric"
                              value={phone}
                              maxLength={isIndia ? 10 : 14}
                              onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                              placeholder="10-digit mobile number"
                              className="w-full h-9 rounded-r-md border border-l-0 border-gray-300 px-3 text-sm focus:outline-none focus:border-[#0081cd]"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="prog-lead-state"
                            className="block text-xs font-medium text-gray-700 mb-1"
                          >
                            {isIndia ? 'State *' : 'State / Province *'}
                          </label>
                          {isIndia ? (
                            <select
                              id="prog-lead-state"
                              value={stateValue}
                              onChange={(e) => setStateValue(e.target.value)}
                              className="w-full h-9 border border-gray-300 rounded-md px-2 text-sm bg-white focus:outline-none focus:border-[#0081cd]"
                            >
                              <option value="">Select State</option>
                              {INDIA_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id="prog-lead-state"
                              type="text"
                              value={stateValue}
                              onChange={(e) => setStateValue(e.target.value)}
                              placeholder="Enter state or province"
                              className="w-full h-9 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#0081cd]"
                            />
                          )}
                        </div>

                        {spec.specializations.length > 0 && (
                          <div>
                            <label
                              htmlFor="prog-lead-spec"
                              className="block text-xs font-medium text-gray-700 mb-1"
                            >
                              Preferred Specialization (Optional)
                            </label>
                            <select
                              id="prog-lead-spec"
                              value={specializationValue}
                              onChange={(e) => setSpecializationValue(e.target.value)}
                              className="w-full h-9 border border-gray-300 rounded-md px-2 text-sm bg-white focus:outline-none focus:border-[#0081cd]"
                            >
                              <option value="">Any / Undecided</option>
                              {spec.specializations.map((sp) => (
                                <option key={sp} value={sp}>
                                  {sp}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {formError && (
                          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                            {formError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full h-10 rounded-md bg-[#c9001a] hover:bg-[#064290] text-white font-bold text-sm uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSubmitting ? 'Submitting...' : `Apply for Online ${spec.shortCode}`}
                        </button>

                        <div className="flex items-center justify-center gap-3 text-[11px] text-gray-500 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <Lock className="w-3 h-3 text-[#064290]" /> 100% Secure
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" /> No Spam Guarantee
                          </span>
                        </div>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Program Overview & Highlights */}
        <section className="py-12 lg:py-16 bg-white">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                  <span className="text-[#3e96cf]">PROGRAM</span>{' '}
                  <span className="text-[#bf0022]">OVERVIEW</span>
                </h2>
                {spec.overviewParagraphs.map((para, idx) => (
                  <p key={idx} className="text-sm sm:text-[15.5px] leading-relaxed text-gray-700">
                    {para}
                  </p>
                ))}
              </div>

              <div className="lg:col-span-5 bg-[#f7f9fc] border border-slate-200 rounded-xl p-6 space-y-3.5">
                <h3 className="text-lg font-bold text-[#064290]">Key Program Highlights</h3>
                <ul className="space-y-2.5">
                  {spec.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-800">
                      <CheckCircle2 className="w-4 h-4 text-[#64b23e] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Specializations / Electives */}
        <section className="py-10 lg:py-14 bg-[#f7f9fc] border-y border-slate-200/80">
          <div className="container">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                <span className="text-[#3e96cf]">ELECTIVES &amp;</span>{' '}
                <span className="text-[#bf0022]">SPECIALIZATIONS</span>
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                Tailor your Online {spec.shortCode} degree with industry-relevant specialization tracks
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {spec.specializations.map((sp) => (
                <div
                  key={sp}
                  className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs flex items-center gap-3 hover:border-[#0081cd] transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-blue-50 text-[#064290] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{sp}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Semester-Wise Curriculum */}
        <section id="curriculum" className="scroll-mt-28 py-12 lg:py-16 bg-white">
          <div className="container max-w-5xl">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                <span className="text-[#3e96cf]">PROGRAM</span>{' '}
                <span className="text-[#bf0022]">CURRICULUM</span>
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                UGC-aligned semester structure covering {spec.durationLabel} ({spec.credits})
              </p>
            </div>

            <div className="space-y-3">
              {spec.semesters.map((sem, idx) => {
                const isOpen = openSemesterIdx === idx;
                return (
                  <div
                    key={sem.semester}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenSemesterIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left bg-[#f8fafc] hover:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-[#064290] text-white text-xs font-bold">
                          {sem.semester}
                        </span>
                        <span className="text-sm sm:text-base font-bold text-gray-900">
                          {sem.subjects.length} Core &amp; Elective Subjects
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#064290] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 py-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {sem.subjects.map((subj) => (
                          <div key={subj} className="flex items-start gap-2 text-sm text-gray-800">
                            <CheckCircle2 className="w-4 h-4 text-[#0081cd] shrink-0 mt-0.5" />
                            <span>{subj}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Fee Structure & Eligibility */}
        <section className="py-12 lg:py-16 bg-[#f7f9fc] border-y border-slate-200/80">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
                <h2 className="text-xl sm:text-2xl font-bold uppercase text-[#064290]">
                  Fee Structure &amp; Financial Aid
                </h2>
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden text-sm">
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 font-semibold">
                    <span>Total Program Fee</span>
                    <span className="text-[#c9001a] font-bold">{spec.totalFee}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-700">Semester-Wise Plan</span>
                    <span className="font-semibold text-gray-900">{spec.semesterFee}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-700">Program Duration</span>
                    <span className="font-semibold text-gray-900">{spec.durationLabel}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-gray-700">Scholarship &amp; EMI</span>
                    <span className="font-semibold text-emerald-700">
                      Up to 30% Off + No-Cost EMI
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('applyModal', spec.shortCode)}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-[#c9001a] hover:bg-[#064290] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Check Scholarship &amp; EMI Eligibility
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
                <h2 className="text-xl sm:text-2xl font-bold uppercase text-[#064290]">
                  Eligibility &amp; Admission Steps
                </h2>
                <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-100 text-sm text-gray-800 leading-relaxed">
                  <strong className="text-[#064290] block mb-1">Official Eligibility:</strong>
                  {spec.eligibility}
                </div>
                <div className="space-y-3">
                  {ADMISSION_STEPS_DATA.map((step, i) => (
                    <div key={step.id} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#064290] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{step.title}</p>
                        <p className="text-xs text-gray-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Official Sample Degree Showcase */}
        <section id="sample-degree" className="scroll-mt-28 py-12 lg:py-16 bg-primary text-white">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="bg-white p-2.5 rounded-lg shadow-xl max-w-[360px] mx-auto">
                  <img
                    src={CERTIFICATE_DATA.certificateImg}
                    alt={`Uttaranchal University Sample Degree Certificate for Online ${spec.shortCode}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain rounded"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-5">
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Earn an Official Uttaranchal University Online {spec.shortCode} Degree
                </h2>
                <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                  Receive a globally accepted, UGC-DEB entitled degree from a NAAC A+ accredited
                  university—treated at par with conventional on-campus degrees for employment,
                  promotions, government exams, and higher education worldwide.
                </p>
                <ul className="space-y-2 text-sm text-white/95">
                  <li className="flex items-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    Official University Seal &amp; Digital Verification (NAD / DigiLocker Ready)
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    Recognized by WES, AIU &amp; Top Corporate Recruiters
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => onOpenModal('applyModal', spec.shortCode)}
                  className="inline-flex items-center justify-center rounded-md h-11 bg-white text-primary px-8 font-bold text-sm hover:bg-white/95 transition-colors cursor-pointer"
                >
                  Apply for Online {spec.shortCode}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Career Opportunities & Hiring Partners */}
        <section className="py-12 lg:py-16 bg-white">
          <div className="container">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                <span className="text-[#3e96cf]">CAREER PATHWAYS &amp;</span>{' '}
                <span className="text-[#bf0022]">TOP RECRUITERS</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
              {spec.careerRoles.map((role) => (
                <div
                  key={role}
                  className="rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 text-center space-y-1.5"
                >
                  <Briefcase className="w-5 h-5 text-[#064290] mx-auto" />
                  <p className="text-xs sm:text-sm font-semibold text-gray-900">{role}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {COMPANY_LOGOS_DATA.slice(0, 8).map((c) => (
                <div
                  key={c.id}
                  className="w-28 h-16 rounded-lg border border-gray-200 bg-white p-2 flex items-center justify-center shadow-2xs"
                >
                  <img
                    src={c.logo}
                    alt={c.name}
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Program FAQs */}
        <section className="py-12 lg:py-14 bg-[#f7f9fc] border-t border-slate-200">
          <div className="container max-w-4xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
              Frequently Asked Questions – Online {spec.shortCode}
            </h2>
            <div className="space-y-3">
              {spec.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm sm:text-base text-gray-900 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-gray-600 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-gray-700 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Explore Other Programs Switcher */}
        <section className="py-10 bg-white border-t border-slate-200">
          <div className="container">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-lg font-bold text-gray-900">Explore Other Online Programs</h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {otherPrograms.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/programs/${p.slug}/`}
                    className="px-4 py-2 rounded-md border border-gray-300 hover:border-[#0081cd] hover:bg-[#0081cd] hover:text-white text-sm font-semibold text-gray-800 transition-colors"
                  >
                    Online {p.shortCode}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onOpenModal={onOpenModal} />
    </div>
  );
}
