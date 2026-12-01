import { useState } from 'react';
import { BadgeCheck, CalendarClock, IndianRupee } from 'lucide-react';
import { Autoplay, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { PROGRAMS_DATA, type ProgramItem } from '../data/universityData';
import type { ModalSource } from './LeadModal';

interface ProgramsSectionProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

type ProgramTab = 'ALL' | 'UG' | 'PG';

export function ProgramsSection({ onOpenModal }: ProgramsSectionProps) {
  const [activeTab, setActiveTab] = useState<ProgramTab>('ALL');

  const pgPrograms = PROGRAMS_DATA.filter((p) => parseInt(p.duration, 10) === 2);
  const ugPrograms = PROGRAMS_DATA.filter((p) => parseInt(p.duration, 10) === 3);

  const visiblePrograms: ProgramItem[] =
    activeTab === 'UG' ? ugPrograms : activeTab === 'PG' ? pgPrograms : PROGRAMS_DATA;

  const headingText =
    activeTab === 'UG'
      ? 'Top Online Bachelors Programs'
      : activeTab === 'PG'
        ? 'Top Online Masters Programs'
        : 'Top Online UG & PG Programs';

  return (
    <section id="programs" className="scroll-mt-28 py-8">
      <div className="container">
        <div className="w-full">
          <div
            role="tablist"
            aria-label="Program categories"
            className="inline-flex items-center rounded-lg bg-muted p-1 md:py-4 lg:py-5 gap-1 mb-4"
          >
            {(
              [
                { key: 'ALL', label: 'All Programs' },
                { key: 'UG', label: 'Bachelors' },
                { key: 'PG', label: 'Masters' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 md:p-4 font-medium cursor-pointer text-xs sm:text-sm transition-all ${
                    isActive
                      ? 'bg-white text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <h2 className="mb-8">{headingText}</h2>

          <div className="relative">
            <Swiper
              key={activeTab}
              slidesPerView={3}
              spaceBetween={20}
              rewind={visiblePrograms.length > 1}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              navigation
              modules={[Navigation, Autoplay]}
              breakpoints={{
                0: { slidesPerView: 1, spaceBetween: 0 },
                575: { slidesPerView: 2, spaceBetween: 20 },
                992: { slidesPerView: 3, spaceBetween: 30 },
              }}
              className="w-full programSlider"
            >
              {visiblePrograms.map((prog) => (
                <SwiperSlide key={prog.id} className="mb-10">
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow bg-white">
                    <div className="relative h-[210px] lg:h-[240px] w-full overflow-hidden bg-gray-100">
                      <img
                        src={prog.courseImg}
                        alt={prog.course}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 md:p-4 xl:p-6 space-y-4">
                      <h3 className="lg:text-lg font-semibold truncate text-gray-900">
                        {prog.course}
                      </h3>
                      <p className="text-sm text-gray-700 flex items-center gap-1">
                        <span className="text-black font-medium flex items-center gap-1">
                          <CalendarClock size={14} /> Duration:
                        </span>{' '}
                        <span className="tabular-nums">{prog.duration}</span>
                      </p>
                      <p className="text-sm text-gray-700 flex items-center gap-1">
                        <span className="text-black font-medium flex items-center gap-1">
                          <IndianRupee size={14} /> Fee:
                        </span>{' '}
                        <span className="tabular-nums">{prog.fees}</span>
                      </p>
                      <p className="text-sm text-gray-700 flex items-center gap-1">
                        <span className="text-black font-medium flex items-center gap-1">
                          <BadgeCheck size={14} /> Approved:
                        </span>{' '}
                        <span>{prog.approvedBy}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenModal('applyModal', prog.shortCode)}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md h-10 px-6 btn-primary w-full"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </section>
  );
}
