import { UNIVERSITY_INFO, WHY_PURSUE_DATA } from '../data/universityData';

export function WhyChooseSection() {
  return (
    <section id="whychooseus" className="scroll-mt-28 py-8 lg:py-16 bg-gray-100">
      <div className="container">
        <div className="bg-white p-4 lg:p-6">
          <div className="mb-8 lg:mb-12 border-b pb-6">
            <h2 className="font-bold mb-2">
              Why Choose {UNIVERSITY_INFO.name.trim()} University?
            </h2>
            <p className="text-sm md:text-base text-muted-foreground">
              Be ahead with Industry-first Advantages.
            </p>
          </div>

          <div className="grid grid-cols-12 gap-5 lg:gap-8 items-start">
            {WHY_PURSUE_DATA.map((item) => (
              <div
                key={item.id}
                className="col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3 h-full"
              >
                <div className="p-2 flex flex-col h-full gap-1">
                  <img
                    src={item.icon}
                    alt={item.title}
                    width={45}
                    height={45}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="mb-3 w-[45px] h-[45px] object-contain"
                  />
                  <h3 className="sm:text-lg lg:text-xl font-medium mb-3 text-gray-900">
                    {item.title}
                  </h3>
                  <p className="text-sm md:text-base text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
