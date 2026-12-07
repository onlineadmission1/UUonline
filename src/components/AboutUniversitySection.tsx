import type { ModalSource } from './LeadModal';

interface AboutUniversitySectionProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

export function AboutUniversitySection({ onOpenModal }: AboutUniversitySectionProps) {
  return (
    <section
      id="about-uttaranchal"
      aria-label="About Uttaranchal University"
      className="scroll-mt-28 py-12 lg:py-16 bg-white"
    >
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.16] tracking-tight">
              <span className="block text-[#5bb83c]">About -</span>
              <span className="block text-[#222222] mt-0.5">Uttaranchal University</span>
            </h2>

            <p className="mt-4 text-sm sm:text-[15px] leading-[1.7] text-[#333333]">
              Founded in 2013 under the Uttaranchal University Act, 2012 (Uttarakhand Act No. 11 of
              2013), Uttaranchal University is located in Dehradun, the capital of Uttarakhand,
              India. It is recognized by the University Grants Commission (UGC) of India under
              Sections 2(f) and 12(B) of its Act. Notably, Uttaranchal University was the first
              private university in Uttarakhand to receive a &ldquo;NAAC A+&rdquo; Grade in its
              initial accreditation cycle, placing it among the top 5% of higher education
              institutions in the country.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpenModal('applyModal')}
                className="inline-flex items-center justify-center border border-[#0b4c94] bg-white text-[#222222] hover:bg-[#0b4c94] hover:text-white text-sm sm:text-[15px] font-medium px-10 py-2.5 transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/src/assets/images/uttaranchal_campus_aerial.webp"
              alt="Aerial view of Uttaranchal University campus in Dehradun"
              width={1200}
              height={670}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover rounded-xs shadow-xs"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
