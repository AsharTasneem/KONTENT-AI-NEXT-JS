"use client";
import { useState, useEffect, JSX } from "react";
import ButtonWithText from "../ButtonWithText";
import SvgImage from "../SvgImage";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { PortableText, PortableTextBlock } from "@/app/lib/portableText";
import { components } from "../Footer";
import SvgRenderer from "../SvgImage";
import navIcon from "../../../public/svg/nav-link-icon.svg";
import { useLenis } from "../LenisProvider";
import Link from "next/link";
import { trackNavigationClick, trackSocialClick } from "@/app/utils/Helpers";

type HeaderProps = {
  data: {
    logo: string;
    menu: { key: string; title: string }[];
    cta: {
      title: string;
      href: string;
      slug?: string;
      key?: string;
      customUrlEnable: boolean;
    };
    socialLinks: { name: string; url: string; icon: string; isAnchorBlank: boolean }[];
    copyRightText: PortableTextBlock;
    menuBg: string;
    languages: { code: string; title: string }[];
  };
  locale?: string;
};

const Header = ({ data, locale }: HeaderProps): JSX.Element => {
  const router = usePathname();
  const lenis = useLenis();
  const [activeItem, setActiveItem] = useState<string | null>(null);

  const selectedObj = data?.languages?.find((val) => `/${val.code}` == router);
  const langArr = data?.languages?.filter((val) => `/${val.code}` !== router);
  const [selectedLanguage, setSelectedLanguage] = useState(
    selectedObj || data?.languages[0]
  );

  const handleChange = (selectedOption: any) => {
    setSelectedLanguage(selectedOption);
    const { value } = selectedOption;
    window.location.href = `/${value}`;
  };

  const [isOpen, setIsOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [lang, setLang] = useState<"en" | "ar">("en");
  // Add these state variables
  const [scrollY, setScrollY] = useState(0);
  let SCROLL_OFFSET = 100; // default fallback

  if (typeof window !== "undefined") {
    SCROLL_OFFSET = window.innerWidth < 1680 ? 72 : 105;
  }


  // Function to handle smooth scroll with offset
  // const scrollToSection = (sectionId: string) => {
  //   const element = document.getElementById(sectionId);

  //   if (element) {
  //     const elementPosition = element.offsetTop;
  //     const offsetPosition = elementPosition - SCROLL_OFFSET;

  //     window.scrollTo({
  //       top: offsetPosition,
  //       behavior: "smooth"
  //     });
  //   }
  // };
  // Function to handle smooth scroll with offset
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);

    // setTimeout(function () {
    if (element) {
      // Check if body is currently fixed (mobile menu is open)
      const isBodyFixed = document.body.style.position === 'fixed';

      let elementPosition;

      if (isBodyFixed) {
        // If body is fixed, we need to calculate position differently
        // First, temporarily restore normal positioning to get accurate measurements
        const currentTop = document.body.style.top;
        document.body.style.position = '';
        document.body.style.top = '';

        // Get the element position
        elementPosition = element.getBoundingClientRect().top + window.scrollY;

        // Restore fixed positioning
        document.body.style.position = 'relative';
        document.body.style.top = currentTop;
      } else {
        // Normal case when body is not fixed
        elementPosition = element.offsetTop;

      }

      const offsetPosition = elementPosition - SCROLL_OFFSET;

      // If mobile menu is open, close it first and then scroll
      if (isOpen) {
        handleOverflow(false);
        setIsOpen(false);

        // Use a small timeout to ensure the body positioning is restored
        setTimeout(() => {
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }, 10);
      } else {
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }
    // }, 50);

  };

  useEffect(() => {
    const handleScroll = () => setIsSticky(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const options = {
      threshold: 0.25,
      root: null,
      // rootMargin: "0px",
      rootMargin: `-${SCROLL_OFFSET}px 0px 0px 0px`, // Apply offset to intersection observer
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          const id = entry.target.getAttribute("id");
          if (id) {
            setActiveItem(id); // ✅ highlight nav link for visible section
          }
        }
      });
    }, options);

    // ✅ Get ids from nav (data.menu in your case)
    const ids = data?.menu?.map((item) => item.key) || [];

    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      ids.forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.unobserve(section);
      });
    };
  }, [data?.menu, SCROLL_OFFSET]);


  const toggleLanguage = () => {
    setLang((prev) => (prev === "en" ? "ar" : "en"));
  };

  const handleOverflow = (open: boolean) => {
    if (open && window.innerWidth < 1280) {
      lenis?.stop();
      // document.documentElement.classList.add("overflow-hidden-tab");
      // Store current scroll position
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      if (window.innerWidth < 992) {
        // Prevent scroll on iOS
        document.body.style.position = 'relative';
        document.body.style.top = `-${currentScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.overflow = 'hidden';
      }

      // Also add to html element for extra safety
      document.documentElement.style.overflow = 'hidden';
    } else {
      lenis?.start();
      // document.documentElement.classList.remove("overflow-hidden-tab");
      if (window.innerWidth < 992) {
        // Restore body styles
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      }
      // Restore scroll position
      window.scrollTo(0, scrollY);
    }
  };



  return (
    <header
      className={`header  ${isOpen ? "open" : ""}`}
    >
      <div className={`container-head ${isSticky ? "sticky" : ""}`}>
        {/* Logo */}
        <div className="headerListing">
          <Link href={`/${locale}`}>
            <div className="logo">
              <SvgImage url={data.logo} />
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="nav">
            {data?.menu &&
              data?.menu?.length > 0 &&
              data?.menu?.map((item, i) => (
                <a
                  key={i}
                  href={`#${item.key}`}
                  className={`body4 ${activeItem === item.key ? "active" : ""}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.key);
                    setActiveItem(item.key);
                    setIsOpen(false);
                    trackNavigationClick(item.title);
                  }} // closes menu after navigation
                >
                  {item.title}
                </a>
              ))}
          </nav>
        </div>

        {/* CTA + Language */}
        <div className="actions">
          <ButtonWithText
            title={data.cta.title}
            onClick={() => {
              if (data.cta.key) {
                scrollToSection(data.cta.key);
                setActiveItem(data.cta.key);
                trackNavigationClick(data.cta.title);
              }
            }}
            className={`lang-switch-btn ${activeItem === data?.cta?.key ? "active" : ""}`}
            href={
              data?.cta?.customUrlEnable && data.cta.href
                ? data?.cta?.href
                : ``
            }
            target={data?.cta?.customUrlEnable ? "_blank" : "_self"}
          />
          <button
            onClick={() => {
              const targetLang =
                langArr?.length > 1
                  ? langArr.slice(1)[0]?.code
                  : langArr?.[0]?.code;

              if (targetLang) {
                window.location.href = `/${targetLang}`;
              }
            }}
            className="lang"
          >
            <p className="lang-text body4">
              {langArr?.length > 1
                ? langArr.slice(1)[0]?.title
                : langArr?.[0]?.title || ""}
            </p>
          </button>
        </div>

        {/* Hamburger */}
        <button
          className={`hamburger ${isOpen ? "open" : ""}`}
          onClick={() => {
            handleOverflow(!isOpen);
            setIsOpen(!isOpen)
          }}
        >
          <span className="line-upper"></span>
          <span className="line-middle"></span>
          <span className="line-bottom"></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobileMenu container ${isOpen ? "open" : ""}`} >
        <div className="mob-menu-content" data-lenis-prevent>
          <div className={`nav-mob ${!isOpen ? "close" : ""}`}>
            {data?.menu?.map((item, i) => (
              <a
                key={i}
                href={`#${item.key}`}
                className={`body1 ${activeItem === item.key ? "active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleOverflow(false)
                  setActiveItem(item.key);
                  setIsOpen(false);
                  scrollToSection(item.key);
                  trackNavigationClick(item.title);
                }}
              >
                {activeItem === item.key && <SvgRenderer url={navIcon.src} className="icon" />}
                {item.title}
              </a>
            ))}
          </div>
          <div className="mob-actions">
            <div className="actionWrap">
              <ButtonWithText
                // className="body4"
                title={data.cta.title}
                onClick={() => {
                  if (data.cta.key) {
                    scrollToSection(data.cta.key);
                    setActiveItem(data.cta.key);
                    trackNavigationClick(data.cta.title);
                  }
                }}
                className={`body4 ${activeItem === data?.cta?.key ? "active" : ""}`}
                href={data.cta.href}
                target={data.cta.customUrlEnable ? "_blank" : "_self"}
              />
              <button
                onClick={() => {
                  const targetLang =
                    langArr?.length > 1
                      ? langArr.slice(1)[0]?.code
                      : langArr?.[0]?.code;

                  if (targetLang) {
                    window.location.href = `/${targetLang}`;
                  }
                }}
                className="lang"
              >
                <p className="lang-text body4">
                  {langArr?.length > 1
                    ? langArr.slice(1)[0]?.title
                    : langArr?.[0]?.title || ""}
                </p>
              </button>
            </div>
          </div>
        </div>
        <div className="bottom-sec">
          {data?.copyRightText && (
            <span className="body4 disclaimer">
              <PortableText
                value={data?.copyRightText || []}
                components={components}
              />
            </span>
          )}
          <div className="social-icons">
            {data?.socialLinks?.map(
              (s, i) =>
                s?.icon &&
                s?.url && (
                  <a
                    key={i}
                    href={s.url}
                    target={s?.isAnchorBlank ? "_blank" : "_self"}
                    className="icon"
                    onClick={() => trackSocialClick(s.name)}
                  >
                    <div className="iconWrap">
                      <SvgImage url={s?.icon} />
                    </div>
                  </a>
                )
            )}
          </div>
        </div>
        {/* Background */}
      </div>
    </header>
  );
};

export default Header;
