import { useEffect, useState } from 'react';
import { MessageSquare, Phone } from 'lucide-react';
import { PARTNER_DETAILS } from '../data/universityData';
import type { ModalSource } from './LeadModal';

interface FooterProps {
  onOpenModal: (source: ModalSource) => void;
}

const WHATSAPP_PREFILL_TEXT = encodeURIComponent(
  'Hello, I am enquiring from Online Uttaranchal University. Please share admission & course details.'
);

const SMS_PREFILL_TEXT = encodeURIComponent(
  'Hello, I am enquiring from Online Uttaranchal University. Please contact me with course details.'
);

export function Footer({ onOpenModal }: FooterProps) {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <footer className="bg-gray-900 text-white pt-6 sm:pb-6 pb-18">
        <div className="container text-center">
          <p className="text-xs sm:text-sm mb-2">
            I authorize a representative to contact me via phone and/or email. This will override
            registry on DND/NDNC.
          </p>
          <p className="text-sm">© {new Date().getFullYear()} All rights reserved.</p>
        </div>
      </footer>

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
        <div className="fixed z-40 bottom-16 sm:bottom-10 right-2 sm:right-4 flex flex-col items-center gap-3">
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
