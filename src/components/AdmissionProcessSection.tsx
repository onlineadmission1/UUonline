import { Dock, FileUp, ScrollText, Send } from 'lucide-react';
import { ADMISSION_STEPS_DATA } from '../data/universityData';

export function AdmissionProcessSection() {
  const stepIcons = [
    <Dock key="dock" size={35} className="mx-auto" />,
    <ScrollText key="scroll" size={35} className="mx-auto" />,
    <FileUp key="fileup" size={35} className="mx-auto" />,
    <Send key="send" size={35} className="mx-auto" />,
  ];

  return (
    <section id="admissionprocess" className="py-8 pt-4 lg:py-16 bg-gray-100 text-center">
      <div className="container">
        <div className="flex flex-col items-center justify-center mb-5 lg:mb-10">
          <h2 className="mb-1">Admission Process</h2>
          <p className="text-gray-900 text-sm md:text-base">
            We are committed to providing a seamless and efficient admission process for our students.
          </p>
        </div>

        <div className="bg-white p-4 pt-8 lg:p-6 lg:pt-12 rounded-xl shadow-lg">
          <div className="grid grid-cols-12 gap-4 lg:gap-0">
            {ADMISSION_STEPS_DATA.map((item, idx) => (
              <div
                key={item.id}
                className={`mb-4 lg:mb-0 border-t-2 border-primary/10 col-span-12 sm:col-span-6 ${
                  ADMISSION_STEPS_DATA.length === 3 ? 'lg:col-span-4' : 'lg:col-span-3'
                }`}
              >
                <div className="px-2 space-y-2">
                  <span className="flex items-center justify-center border-2 border-primary text-primary font-semibold rounded-full -mt-4 w-[30px] h-[30px] mx-auto bg-white tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex items-center justify-center mx-auto my-4 bg-primary/10 text-primary rounded-full p-2 w-[60px] h-[60px]">
                    {stepIcons[idx] ?? <Send size={35} className="mx-auto" />}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
