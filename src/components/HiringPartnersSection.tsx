import { COMPANY_LOGOS_DATA, UNIVERSITY_INFO } from '../data/universityData';

export function HiringPartnersSection() {
  const repeatedLogos = [...COMPANY_LOGOS_DATA, ...COMPANY_LOGOS_DATA];

  return (
    <section id="ourlearner" className="pt-8 lg:pt-16 bg-gray-100">
      <div className="container">
        <div className="flex flex-col gap-1 mb-5 lg:mb-10 text-center">
          <h2 className="font-bold">Our learners work at</h2>
          <p className="text-sm text-gray-700">
            Top hiring partners of {UNIVERSITY_INFO.name}University
          </p>
        </div>

        <div className="relative overflow-hidden whitespace-nowrap">
          <div className="marquee-track flex gap-3 md:gap-4 cursor-pointer py-2">
            {repeatedLogos.map((company, idx) => (
              <div
                key={`${company.id}-${idx}`}
                className="flex items-center justify-center bg-white p-3 shadow-lg overflow-hidden rounded h-[80px] w-[160px] md:w-[200px] shrink-0"
              >
                <img
                  src={company.logo}
                  alt={company.name}
                  width={100}
                  height={100}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
