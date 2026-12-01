import { useEffect, useState } from 'react';
import { ArrowUp, ExternalLink, Mail, MessageCircle, MessageSquare, Phone } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PARTNER_DETAILS } from '../data/universityData';
import type { ModalSource } from './LeadModal';

interface FooterProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

const CONTACT_EMAIL = 'onlineadmissionguid@gmail.com';
const CONTACT_PHONE_DISPLAY = `+91 ${PARTNER_DETAILS.contactNumber}`;

const WHATSAPP_PREFILL_TEXT = encodeURIComponent(
  'Hello, I am enquiring from Online Uttaranchal University. Please share admission & course details.'
);

const SMS_PREFILL_TEXT = encodeURIComponent(
  'Hello, I am enquiring from Online Uttaranchal University. Please contact me with course details.'
);

const FOOTER_PROGRAMS = [
  { label: 'Master of Business Administration (MBA)', to: '/programs/mba/' },
  { label: 'Master of Computer Applications (MCA)', to: '/programs/mca/' },
  { label: 'Bachelor of Business Administration (BBA)', to: '/programs/bba/' },
  { label: 'Bachelor of Computer Applications (BCA)', to: '/programs/bca/' },
  { label: 'Bachelor of Arts (BA)', to: '/programs/ba/' },
];

export function Footer({ onOpenModal }: FooterProps) {
  const [scrollY, setScrollY] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateOrScroll = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 160);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <footer className="bg-[#191c1f] text-[#e5e7eb] pt-12 sm:pt-14 sm:pb-8 pb-20">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: About */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-lg font-bold text-white">About</h3>
              <p className="text-[13.5px] leading-[1.7] text-[#d1d5db]">
                The university came into establishment in 2013, vide Uttaranchal University Act, 2012
                (Uttarakhand Act. No. 11 of 2013) as a Private University. It&apos;s located in
                Dehradun, the capital city of the Indian state of Uttarakhand. The Uttaranchal
                University has been recognized by the University Grants Commission, Government of
                India, under Sections 2(f) and 12(B) of the UGC Act, 1956, and other statutory
                bodies of the State and the nation. Its lush green campus is situated on NH-72,
                Dehradun, India.{' '}
                <button
                  type="button"
                  onClick={() => navigateOrScroll('about-uttaranchal')}
                  className="text-white underline-offset-2 hover:underline font-medium cursor-pointer"
                >
                  Read More
                </button>
              </p>

              <button
                type="button"
                onClick={() => onOpenModal('applyModal')}
                className="w-full sm:w-auto max-w-xs text-left rounded-lg bg-[#0d5ca8] hover:bg-[#0b4d8e] px-4 py-3 text-white text-[13px] font-medium leading-snug inline-flex items-start gap-2.5 transition-colors shadow-sm cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Click Here for Admission &amp; Scholarship Enquiry</span>
              </button>
            </div>

            {/* Column 2: Programs */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-lg font-bold text-white">Programs</h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#e5e7eb]">
                {FOOTER_PROGRAMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="hover:text-white hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Others */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-bold text-white">Others</h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#e5e7eb]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('ranking')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    UGC-DEB Approvals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('benefits-enrolling')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Faculty &amp; LMS
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('faq')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('admission-process')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    How to Apply?
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('about-uttaranchal')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Uttaranchal University
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateOrScroll('samplecertificate')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Sample Degree Certificate
                  </button>
                </li>
                <li>
                  <Link
                    to="/blogs/"
                    className="hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    Student Guides &amp; Blog
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('applyModal')}
                    className="text-left hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Apply Now
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact (User's Own Lead Contact Details) */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-lg font-bold text-white">Contact</h3>
              <div className="space-y-4 text-[13.5px]">
                <div>
                  <p className="text-[#9ca3af] text-xs mb-0.5">Address:</p>
                  <p className="text-[#e5e7eb] leading-relaxed">
                    Premnagar, Dehradun - 248007,
                    <br />
                    Uttarakhand, INDIA
                  </p>
                </div>

                <div>
                  <p className="text-[#9ca3af] text-xs mb-0.5">Admission Helpline:</p>
                  <a
                    href={`tel:+91${PARTNER_DETAILS.contactNumber}`}
                    className="text-white font-medium hover:underline underline-offset-4"
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>

                <div>
                  <p className="text-[#9ca3af] text-xs mb-0.5">Email:</p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-white font-medium hover:underline underline-offset-4 break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>

                <div>
                  <p className="text-[#9ca3af] text-xs mb-0.5">WhatsApp &amp; SMS Support:</p>
                  <a
                    href={`https://wa.me/${PARTNER_DETAILS.whatsappNumber}?text=${WHATSAPP_PREFILL_TEXT}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white font-medium hover:underline underline-offset-4"
                  >
                    {CONTACT_PHONE_DISPLAY} (24x7 Counsellor Desk)
                  </a>
                </div>

                <div>
                  <p className="text-[#9ca3af] text-xs mb-2">Get Connected</p>
                  <div className="flex items-center gap-3.5 text-[#9ca3af]">
                    <a
                      href={`https://wa.me/${PARTNER_DETAILS.whatsappNumber}?text=${WHATSAPP_PREFILL_TEXT}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp Admission Support"
                      className="hover:text-[#25D366] transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                    </a>
                    <a
                      href={`sms:+91${PARTNER_DETAILS.contactNumber}?body=${SMS_PREFILL_TEXT}`}
                      aria-label="Send Normal SMS Message"
                      className="hover:text-[#3e96cf] transition-colors"
                    >
                      <MessageSquare className="w-5 h-5" />
                    </a>
                    <a
                      href={`tel:+91${PARTNER_DETAILS.contactNumber}`}
                      aria-label="Call Admission Helpline"
                      className="hover:text-white transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                    </a>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      aria-label="Email Admission Support"
                      className="hover:text-white transition-colors"
                    >
                      <Mail className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Divider with Centered Uttaranchal Crest */}
          <div className="relative mt-10 pt-8 border-t border-white/10 text-center">
            <div className="inline-flex flex-col items-center justify-center mb-3 opacity-45">
              <svg
                viewBox="0 0 64 64"
                className="w-10 h-10 text-[#9ca3af]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 10h40v24c0 12-9 20-20 24-11-4-20-12-20-24V10Z"
                  fill="currentColor"
                  fillOpacity="0.25"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M19 23c8 4 18 4 26-3M19 31c8 4 18 4 26-3M21 39c7 3 15 3 22-2"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="mt-1 text-[10px] tracking-[0.22em] uppercase font-semibold text-[#9ca3af]">
                Uttaranchal University
              </span>
            </div>

            <p className="text-[11.5px] text-[#9ca3af] max-w-2xl mx-auto mb-1.5">
              I authorize a representative to contact me via phone, SMS, WhatsApp, or email. This
              will override registry on DND/NDNC.
            </p>
            <p className="text-xs sm:text-[13px] text-[#d1d5db]">
              © {new Date().getFullYear()} Online Uttaranchal University. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {scrollY > 300 && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="hidden sm:flex fixed bottom-3 right-3 sm:right-4 z-30 h-9 w-9 rounded-md bg-[#489bd2] hover:bg-[#0081cd] text-white items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <div
        className={`${scrollY > 100 ? 'flex' : 'hidden'} ${
          PARTNER_DETAILS.contactNumber ? 'p-0' : 'p-1'
        } sm:hidden fixed bottom-0 right-0 w-full bg-white z-40 border-t border-gray-100`}
      >
        <button
          type="button"
          onClick={() => onOpenModal('applyModal')}
          className={`btn-primary py-2.5 uppercase font-medium ${
            PARTNER_DETAILS.contactNumber ? 'w-[50%] rounded-none' : 'w-full rounded-sm'
          }`}
        >
          Apply Now
        </button>
        {PARTNER_DETAILS.contactNumber ? (
          <a
            href={`tel:+91${PARTNER_DETAILS.contactNumber}`}
            className="btn-secondary w-[50%] rounded-none py-2.5 uppercase font-medium flex items-center justify-center gap-2 text-white"
          >
            <Phone size={16} />
            Call Now
          </a>
        ) : null}
      </div>

      {PARTNER_DETAILS.whatsappNumber || PARTNER_DETAILS.contactNumber ? (
        <div className="fixed z-40 bottom-16 right-3 sm:right-4 flex flex-col items-center gap-3">
          {PARTNER_DETAILS.whatsappNumber ? (
            <a
              href={`https://wa.me/${PARTNER_DETAILS.whatsappNumber}?text=${WHATSAPP_PREFILL_TEXT}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Online Uttaranchal University"
              title="WhatsApp (+91 6388603391)"
              className="cursor-pointer h-13 w-13 sm:h-14 sm:w-14 p-1.5 rounded-full overflow-hidden flex items-center justify-center shadow-lg bg-[#25D366] text-white hover:scale-105 transition-transform"
            >
              <svg
                viewBox="0 0 32 32"
                fill="currentColor"
                className="w-7 h-7 sm:w-8 sm:h-8 text-white"
                aria-hidden="true"
              >
                <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.349.615 4.642 1.784 6.662L2.556 29.333l6.831-1.792a13.27 13.27 0 0 0 6.617 1.766h.006c7.363 0 13.336-5.973 13.336-13.337 0-3.562-1.387-6.912-3.905-9.431A13.255 13.255 0 0 0 16.004 2.667zm7.775 18.881c-.327.921-1.908 1.763-2.64 1.874-.672.1-1.522.142-2.456-.155-.566-.18-1.292-.42-2.221-.821-3.907-1.686-6.458-5.616-6.652-5.875-.195-.259-1.588-2.111-1.588-4.027 0-1.916 1.004-2.858 1.361-3.247.357-.389.778-.486 1.038-.486s.519.003.746.014c.239.012.56-.091.876.668.325.779 1.104 2.695 1.201 2.89.097.195.162.422.032.681-.13.259-.195.422-.389.649-.195.227-.41.508-.584.681-.195.195-.398.406-.171.796.227.389 1.01 1.667 2.169 2.7 1.491 1.33 2.747 1.742 3.136 1.937.389.195.616.162.843-.097.227-.259.973-1.136 1.232-1.526.259-.389.519-.325.876-.195.357.13 2.27 1.071 2.659 1.266.389.195.649.292.746.454.097.162.097.94-.23 1.861z" />
              </svg>
            </a>
          ) : null}

          {PARTNER_DETAILS.contactNumber ? (
            <a
              href={`sms:+91${PARTNER_DETAILS.contactNumber}?body=${SMS_PREFILL_TEXT}`}
              aria-label="Send Normal SMS Message - Online Uttaranchal University"
              title="Send Normal Message (+91 6388603391)"
              className="cursor-pointer h-13 w-13 sm:h-14 sm:w-14 p-1.5 rounded-full overflow-hidden flex items-center justify-center shadow-lg bg-[#0081cd] text-white hover:scale-105 transition-transform"
            >
              <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
