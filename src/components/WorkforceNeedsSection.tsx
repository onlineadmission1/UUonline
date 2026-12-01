const WORKFORCE_CARDS = [
  {
    id: 'management-growth',
    titleLine1: '8% Job Growth in',
    titleLine2: 'the Management Sector',
    description:
      'The overall employment in the management occupations is projected to grow 8 percent from 2021 to 2031, faster than the average for all occupations.',
    courtesy: 'U.S. BUREAU OF LABOUR STATISTICS',
  },
  {
    id: 'it-jobs',
    titleLine1: '4.5 Lakh Jobs',
    titleLine2: 'in IT Sector',
    description:
      'The Indian IT industry is expected to grow 15.5% - the highest since 2011 - to reach $227 billion revenue; while adding about 4.5 lakh jobs during the year, according to the National Association of Software & Services Companies (NASSCOM).',
    courtesy: 'NASSCOM',
  },
];

export function WorkforceNeedsSection() {
  return (
    <section
      id="workforce-needs"
      aria-label="Meeting the Needs of a Growing Workforce"
      className="py-14 lg:py-20 bg-[#4095cc] text-white"
    >
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-10 lg:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-bold uppercase tracking-wide leading-tight text-white">
            MEETING THE NEEDS
            <br />
            OF A GROWING WORKFORCE
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {WORKFORCE_CARDS.map((card) => (
            <div
              key={card.id}
              className="rounded-lg border border-white/30 p-7 sm:p-9 lg:p-10 flex flex-col justify-between bg-white/[0.02]"
            >
              <div>
                <h3 className="text-xl sm:text-[23px] font-bold text-white leading-snug mb-3.5">
                  {card.titleLine1}
                  <br />
                  {card.titleLine2}
                </h3>
                <p className="text-sm sm:text-[15px] text-white/95 leading-relaxed mb-7">
                  {card.description}
                </p>
              </div>

              <div className="rounded-sm bg-[#2172a3] px-4 py-3 text-xs sm:text-sm text-white/95">
                <span>Courtesy: </span>
                <strong className="font-bold tracking-wide">{card.courtesy}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
