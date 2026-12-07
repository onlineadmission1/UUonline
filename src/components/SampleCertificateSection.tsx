import { CERTIFICATE_DATA } from '../data/universityData';
import type { ModalSource } from './LeadModal';

interface SampleCertificateSectionProps {
  onOpenModal: (source: ModalSource) => void;
}

export function SampleCertificateSection({ onOpenModal }: SampleCertificateSectionProps) {
  const advantages = CERTIFICATE_DATA.advantage
    ? CERTIFICATE_DATA.advantage.split(/\r?\n/).filter(Boolean)
    : [];

  return (
    <section id="samplecertificate" className="py-8 lg:py-16 bg-primary">
      <div className="container">
        <div className="grid grid-cols-12 gap-6 lg:gap-10 items-center text-white">
          <div className="relative col-span-12 lg:col-span-5">
            <img
              src={CERTIFICATE_DATA.certificateImg}
              alt="Sample Certificate"
              width={450}
              height={600}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full max-w-[380px] mx-auto object-contain rounded"
            />
          </div>
          <div className="col-span-12 lg:col-span-7">
            <div className="space-y-6 lg:space-y-10">
              <div className="space-y-4">
                <h2 className="font-bold">{CERTIFICATE_DATA.title}</h2>
                <p className="text-sm lg:text-base">{CERTIFICATE_DATA.subtitle}</p>
              </div>
              {advantages.length > 0 && (
                <ul className="text-xs sm:text-sm space-y-3 border-l-2 border-white/40 ps-3">
                  {advantages.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => onOpenModal('applyModal')}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md h-11 bg-white text-primary w-full sm:w-auto px-6 sm:px-10 font-semibold cursor-pointer hover:bg-white/95 transition-colors"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
