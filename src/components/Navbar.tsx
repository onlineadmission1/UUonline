import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { ModalSource } from './LeadModal';

interface NavbarProps {
  onOpenModal: (source: ModalSource, preselectedCourse?: string) => void;
}

const OFFICIAL_PROGRAMS = [
  { label: 'Master of Business Administration (MBA)', code: 'MBA' },
  { label: 'Master of Computer Applications (MCA)', code: 'MCA' },
  { label: 'Bachelor of Business Administration (BBA)', code: 'BBA' },
  { label: 'Bachelor of Computer Applications (BCA)', code: 'BCA' },
  { label: 'Bachelor of Arts (BA)', code: 'BA' },
];

const ANNOUNCEMENT_ITEMS = [
  'Admissions Open for January 2027 Session',
  'Avail Scholarship upto 30%',
  'Admissions Open for January 2027 Session',
  'Avail Scholarship upto 30%',
];

export function Navbar({ onOpenModal }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const scrollToSectionOrNavigate = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectProgram = (code: string) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(`/programs/${code.toLowerCase()}/`);
  };

  const handleAboutClick = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    scrollToSectionOrNavigate('about-uttaranchal');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Running Top Announcement Bar above Header */}
      <button
        type="button"
        onClick={() => onOpenModal('applyModal')}
        aria-label="Admissions Open for January 2027 Session - Avail Scholarship upto 30%"
        className="w-full bg-[#1f72c3] hover:bg-[#1a64ad] text-white overflow-hidden py-1.5 sm:py-2 transition-colors cursor-pointer block"
      >
        <div className="marquee-track items-center text-[13px] sm:text-[14px] font-bold tracking-[0.01em] whitespace-nowrap">
          <div className="flex items-center gap-12 sm:gap-16 pr-12 sm:pr-16 shrink-0">
            {ANNOUNCEMENT_ITEMS.map((text, idx) => (
              <span key={`a-${idx}`}>{text}</span>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="flex items-center gap-12 sm:gap-16 pr-12 sm:pr-16 shrink-0"
          >
            {ANNOUNCEMENT_ITEMS.map((text, idx) => (
              <span key={`b-${idx}`}>{text}</span>
            ))}
          </div>
        </div>
      </button>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3">
        <div className="relative flex items-center">
          <div className="w-full flex items-center justify-between gap-3 xl:gap-6">
            {/* Left: Official Online Uttaranchal + 25+ Years Logo */}
            <Link
              to="/"
              className="flex shrink-0 items-center h-[42px] sm:h-[52px] lg:h-[56px]"
            >
              <img
                src="/assets/images/24_onlineUU.webp"
                alt="Online Uttaranchal University - 25+ Years of Excellence"
                width={180}
                height={56}
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-auto object-contain"
              />
            </Link>

            {/* Desktop Right Controls */}
            <div className="hidden lg:flex items-center justify-end flex-1 gap-3 xl:gap-5">
              {/* Right: Programs And Degrees + About Us + Blog + Apply Now */}
              <div className="flex items-center gap-2">
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="h-[44px] px-4 xl:px-5 rounded-[6px] border border-[#cccccc] bg-white hover:border-[#0081cd] text-[#111111] text-[14px] xl:text-[15px] font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Programs And Degrees</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#c9001a] transition-transform duration-150 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {dropdownOpen && (
                    <ul
                      role="menu"
                      className="absolute left-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-md shadow-lg py-1.5 z-50"
                    >
                      {OFFICIAL_PROGRAMS.map((prog) => (
                        <li key={prog.code} role="none">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectProgram(prog.code)}
                            className="w-full text-left px-4 py-2.5 text-sm text-[#111111] hover:bg-[#f5f5f5] hover:text-[#064290] font-medium transition-colors cursor-pointer"
                          >
                            {prog.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAboutClick}
                  className="h-[44px] px-4 xl:px-5 rounded-[6px] border border-[#cccccc] bg-white hover:bg-[#0081cd] hover:text-white hover:border-[#0081cd] text-[#111111] text-[14px] xl:text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  About Us
                </button>

                <Link
                  to="/blogs/"
                  className={`h-[44px] px-4 xl:px-5 rounded-[6px] border text-[14px] xl:text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    location.pathname.startsWith('/blogs')
                      ? 'bg-[#0081cd] text-white border-[#0081cd]'
                      : 'border-[#cccccc] bg-white hover:bg-[#0081cd] hover:text-white hover:border-[#0081cd] text-[#111111]'
                  }`}
                >
                  Blog
                </Link>

                <button
                  type="button"
                  onClick={() => onOpenModal('applyModal')}
                  className="h-[44px] px-5 xl:px-6 rounded-[6px] bg-[#c9001a] hover:bg-[#0081cd] text-white text-[14px] xl:text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply Now
                </button>
              </div>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenModal('applyModal')}
                className="h-9 px-3.5 rounded-[6px] bg-[#c9001a] hover:bg-[#0081cd] text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Apply Now
              </button>
              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="h-9 w-9 rounded-[6px] border border-[#cccccc] bg-white text-[#111111] inline-flex items-center justify-center cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-gray-200 space-y-2.5 pb-1">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-500 px-1">
                Programs And Degrees
              </p>
              <div className="grid grid-cols-1 gap-1">
                {OFFICIAL_PROGRAMS.map((prog) => (
                  <button
                    key={prog.code}
                    type="button"
                    onClick={() => handleSelectProgram(prog.code)}
                    className="w-full text-left px-3 py-2 text-sm rounded border border-gray-200 bg-gray-50 text-[#111111] font-medium hover:border-[#0081cd] cursor-pointer"
                  >
                    {prog.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleAboutClick}
                className="h-10 rounded-[6px] border border-[#cccccc] bg-white text-[#111111] text-sm font-semibold cursor-pointer"
              >
                About Us
              </button>
              <Link
                to="/blogs/"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 rounded-[6px] border border-[#cccccc] bg-white text-[#111111] text-sm font-semibold inline-flex items-center justify-center cursor-pointer"
              >
                Blog
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal('applyModal');
              }}
              className="w-full h-11 px-4 rounded-[6px] bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold flex items-center justify-center cursor-pointer"
            >
              Apply Now
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
