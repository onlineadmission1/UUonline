import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS_DATA } from '../data/universityData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-8 pt-4 lg:py-16 bg-white">
      <div className="container">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-1 xl:col-span-2" />
          <div className="col-span-12 lg:col-span-10 xl:col-span-8">
            <h2 className="mb-6 lg:mb-10 text-center">
              Frequently Asked Questions
              <span className="block border-b-2 border-primary w-[65px] lg:w-[85px] mx-auto pb-2" />
            </h2>

            <div className="w-full">
              {FAQS_DATA.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={faq.id} className="border-b last:border-b-0">
                    <h3 className="flex">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left font-medium transition-all outline-none text-base lg:text-lg cursor-pointer"
                      >
                        <span className={isOpen ? 'text-primary' : 'text-gray-900'}>
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-1 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-primary' : ''
                          }`}
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div className="pt-0 pb-4 text-muted-foreground text-sm lg:text-base">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
