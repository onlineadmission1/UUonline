import { BANNER_DATA } from '../data/universityData';

export function BannerSection() {
  const desktopBanners = BANNER_DATA.filter((b) => b.type === 'desktop');
  const mobileBanners = BANNER_DATA.filter((b) => b.type === 'mobile');

  const desktopList = desktopBanners.length ? desktopBanners : mobileBanners;
  const mobileList = mobileBanners.length ? mobileBanners : desktopBanners;

  return (
    <section id="home" className="relative">
      <h1 className="sr-only">
        Online Uttaranchal University – UGC-DEB Approved Online Degree Programs
      </h1>
      <div className="hidden md:block">
        {desktopList.map((banner) => (
          <img
            key={banner.id}
            src={banner.image}
            alt="Online Uttaranchal University Banner"
            width={1920}
            height={600}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover"
          />
        ))}
      </div>
      <div className="block md:hidden">
        {mobileList.map((banner) => (
          <img
            key={banner.id}
            src={banner.image}
            alt="Online Uttaranchal University Banner"
            width={768}
            height={768}
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover"
          />
        ))}
      </div>
    </section>
  );
}
