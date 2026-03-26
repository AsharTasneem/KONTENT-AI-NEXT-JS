"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import SvgRenderer from "../SvgImage";
import "simplebar-react/dist/simplebar.min.css";
import Lines from "../Lines/lines";
import { Swiper, SwiperSlide } from "swiper/react";
import Image from "next/image";
import close from "../../../public/svg/close.svg";
import moreIcon from "../../../public/svg/more-icon.svg";
import UseMediaQuery from "../UseMediaQuery";
import ReactModal from "react-modal";
import SimpleBar from "simplebar-react";
import { Swiper as SwiperType } from "swiper/types";
import { PortableText, PortableTextBlock } from "@/app/lib/portableText";
import FadeAnim from "../FadeAnim";
import SliderNavigation from "@/components/SliderNavigation";
import ButtonWithText from "../ButtonWithText";
import ArrowRight from "../../../public/svg/arrow.svg";
import Close from "../../../public/svg/close2.svg";
import SlashGroup from "../../../public/svg/slash-group.svg";
import { components } from "../Footer";
import LineUpAnim from "../LineUpAnim";
import { useLenis } from "../LenisProvider";

interface ITeamMember {
  content: PortableTextBlock[];
  designation: string;
  image: string;
  imageLqip: string;
  popupImage: string;
  name: string;
  title: string;
  ctaTitle: string;
}
interface IItem {
  secondaryTitle: string;
  subtitle: string;
  title: string;
  teamMembers: ITeamMember[];
}

interface ITeamData {
  teams: IItem[];
  title: string;
  closeButtonText: string;
  _type: string;
}

const TabsWithSlider = ({ data }: { data: ITeamData }) => {
  const lenis = useLenis();
  const [activeTab, setActiveTab] = useState(0);
  const swiperRef = useRef<any>(null);
  const isSmallDesktop = UseMediaQuery("(max-width: 1680px)");
  const isTablet = UseMediaQuery("(max-width: 1210px)");
  const isMobile = UseMediaQuery("(max-width: 768px)");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ITeamMember>();
  const [shouldDisableArrows, setShouldDisableArrows] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [needsScroll, setNeedsScroll] = useState(false);

  const slidesPerView = isMobile ? 2 : isTablet ? 3 : 4;
  useEffect(() => {
    if (swiperRef.current && swiperRef.current.swiper) {
      handleSlideChange(swiperRef.current.swiper);
    }
    const tabContent = document.querySelector(".tab-content");
    if (tabContent) {
      tabContent.classList.add("tab-change-anim");

      const timeout = setTimeout(() => {
        tabContent.classList.remove("tab-change-anim");
      }, 700);

      return () => clearTimeout(timeout);
    }
  }, [activeTab, isMobile, isTablet]);

  // Function to check if arrow buttons should be disabled
  const checkArrowDisable = (swiper: SwiperType) => {
    const totalSlides = swiper.slides.length; // Total number of slides
    if (totalSlides <= slidesPerView) {
      setShouldDisableArrows(true);
    } else {
      setShouldDisableArrows(false);
    }
  };
  // Function to switch tabs
  const handleTabClick = (tab: number) => {
    setActiveTab(tab);
  };

  const handleSlidePrev = () => {
    if (swiperRef.current && swiperRef.current.swiper) {
      swiperRef.current.swiper.slidePrev();
    }
  };
  const handleSlideNext = () => {
    if (swiperRef.current && swiperRef.current.swiper) {
      swiperRef.current.swiper.slideNext();
    }
  };

  const handleSlideChange = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    checkArrowDisable(swiper);
  };

  const [swiperHeight, setSwiperHeight] = useState("auto");

  const updateSwiperHeight = () => {
    setTimeout(() => {
      if (swiperRef.current && swiperRef.current.swiper) {
        const swiperWrapper = swiperRef.current.swiper.wrapperEl; // Target the swiper wrapper
        setSwiperHeight(swiperWrapper.offsetHeight + 1);
      }
    }, 100);
  };

  const checkScroll = () => {
    if (contentRef.current) {
      const { scrollHeight, clientHeight } = contentRef.current;

      setNeedsScroll(scrollHeight > clientHeight);
    }
  };

  useLayoutEffect(() => {
    checkScroll(); // check initially

    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [data]);

  useEffect(() => {
    const handleResize = () => {
      setSwiperHeight("auto");

      setTimeout(updateSwiperHeight, 200);
    };

    if (swiperRef.current && swiperRef.current.swiper) {
      updateSwiperHeight();
      swiperRef.current.swiper.on("slideChange", updateSwiperHeight);
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Add these state variables
  const [scrollY, setScrollY] = useState(0);

  // Enhanced modal functions
  const openModal = (item: ITeamMember) => {
    setSelectedMember(item);
    setModalIsOpen(true);

    // Store current scroll position
    const currentScrollY = window.scrollY;
    setScrollY(currentScrollY);

    // Prevent scroll on iOS
    document.body.style.position = 'fixed';
    document.body.style.top = `-${currentScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.overflow = 'hidden';

    // Also add to html element for extra safety
    document.documentElement.style.overflow = 'hidden';

    setTimeout(() => {
      checkScroll();
    }, 100);

    lenis?.stop();
  };

  const closeModal = () => {
    setModalIsOpen(false);

    // Restore body styles
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    // Restore scroll position
    window.scrollTo(0, scrollY);

    lenis?.start();
  };

  // const openModal = (item: ITeamMember) => {
  //   setSelectedMember(item);
  //   setModalIsOpen(true);
  //   document.documentElement.classList.add("overflow-hidden");
  //   setTimeout(() => {
  //     checkScroll();
  //   }, 100);
  //   lenis?.stop();
  // };

  // const closeModal = () => {
  //   setModalIsOpen(false);
  //   document.documentElement.classList.remove("overflow-hidden");
  //   lenis?.start();
  // };

  return (
    <>
      <section
        className="tabs-with-slider-wrapper sec-bottom-padding"
        id={data?._type}
      >
        <div className="container--left">
          <div className="tabs-with-slider">
            <div className="section-header container--right">
              <div className="slider-title">
                <LineUpAnim >
                  <h2 className="display-2">
                    {/* {(data && data?.teams[activeTab].title) || ""} */}
                    {(data && data?.title) || ""}
                  </h2>
                </LineUpAnim>
              </div>
              {/* Tab Navigation */}
              <div className="tab-nav">
                {data?.teams &&
                  data?.teams?.length > 0 &&
                  data?.teams?.map((item, index) => {
                    return (
                      <div
                        className={`${activeTab === index ? "active" : ""
                          } tab-title-wrap`}
                        onClick={() => handleTabClick(index)}
                        key={index}
                      >
                        <FadeAnim variant="fadeUp" animationDelay="0.2" className="anim-wh-auto">
                          <h3 className="heading3 tab-title">{item?.title}</h3>
                        </FadeAnim>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="tab-content tab-change-anim">
              <div>
                <Swiper
                  // style={{ height: swiperHeight }}
                  key={activeTab}
                  slidesPerView={1}
                  className="slider-wrapper"
                  ref={swiperRef}
                  speed={700}
                  loop={
                    data?.teams[activeTab]?.teamMembers?.length > slidesPerView
                  }
                  spaceBetween={20}
                  onSlideChange={handleSlideChange}
                  onInit={(swiper) => handleSlideChange(swiper)} // to set initial state
                  allowTouchMove={true}
                  breakpoints={{
                    600: {
                      slidesPerView: 2.7,
                      spaceBetween: 30,
                    },
                    992: {
                      slidesPerView: 4.2,
                      spaceBetween: 40,
                    },
                    1281: {
                      slidesPerView: 4.2,
                      spaceBetween: 40,
                    },
                    1681: {
                      slidesPerView: 4.2,
                      spaceBetween: 40,
                    },
                  }}
                >
                  {data &&
                    data?.teams[activeTab]?.teamMembers &&
                    data?.teams[activeTab]?.teamMembers?.length > 0 &&
                    data?.teams[activeTab]?.teamMembers?.map((item, index) => {
                      return (
                        <SwiperSlide className="teamSlide" key={index}>
                          <FadeAnim
                            variant="fadeUp"
                            isRotate={true}
                            className="anim-wh-auto-timeline"
                            // animationDuration={'2'}
                            animationDelay={`${index * 0.2}`} // mutliply by index
                          >
                            <div className={`teamCard`} onClick={() => openModal(item)}>
                              <div className="teamCardContent">
                                <Image
                                  src={item?.image ? item?.image : '/images/placeHolderImage'}
                                  alt="card-bg-image"
                                  layout="fill"
                                  unoptimized
                                  placeholder={item?.imageLqip ? "blur" : "empty"}
                                  blurDataURL={item?.imageLqip}
                                  priority={true}
                                  className="cgsCardImg"
                                />
                                <h3 className="teamTitle heading3">
                                  {item?.name}
                                </h3>
                                <p className="teamDesignation body3">
                                  {item?.designation}
                                </p>
                                <div className="readMoreBtn">
                                  <span className="moreIcon">
                                    <SvgRenderer url={SlashGroup.src} />
                                  </span>
                                  <ButtonWithText
                                    title={item?.ctaTitle}
                                    className="body3"
                                    iconPosition="after"
                                    icon={<SvgRenderer url={ArrowRight.src} />}
                                  // onClick={() => openModal(item)}
                                  />
                                </div>
                              </div>
                            </div>
                          </FadeAnim>
                        </SwiperSlide>
                      );
                    })}
                </Swiper>

                <SliderNavigation
                  swiperRef={swiperRef}
                  totalSlides={data?.teams[activeTab]?.teamMembers.length}
                  disableOnEdges={false}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <ReactModal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="leader Modal"
        className="leader-modal"
        overlayClassName="leader-modal-overlay"
      >
        <div className="modal-img">
          {/* {selectedMember?.popupImage && ( */}
          <Image
            src={selectedMember?.popupImage ?? '/images/peter-1.png'}
            alt="logo"
            unoptimized
            // quality={100}
            className="advisorLogoImg"
            placeholder={selectedMember?.imageLqip ? "blur" : "empty"}
            blurDataURL={selectedMember?.imageLqip}
            layout="fill"
          />
          {/* )} */}
          <div className="modal-header">
            <h2 className="heading2 modal-heading">{selectedMember?.name}</h2>
            <p className="body2 modal-sub-heading">
              {selectedMember?.designation}{" "}
            </p>
          </div>
        </div>
        <div className="modal-content" data-lenis-prevent>
          <div className="close_icon" onClick={closeModal}>
            <SvgRenderer url={close.src} className="btn-svg-box" />
          </div>
          <div className="modal-header">
            <h2 className="heading2 modal-heading">{selectedMember?.name}</h2>
            <p className="body2 modal-sub-heading">
              {selectedMember?.designation}{" "}
            </p>
          </div>
          <div data-lenis-prevent className={`modal-content-wrapper ${needsScroll ? "modal-body-height" : ""}`} ref={contentRef}>
            <SimpleBar
              className="modal-scrollbar"
              forceVisible="y"
              autoHide={true}
            >
              <span className="body1 modal-para">
                <PortableText value={selectedMember?.content || []} />
              </span>
            </SimpleBar>
          </div>
        </div>
        <div className="modal-footer">
          <ButtonWithText
            title={data?.closeButtonText || ''}
            className="body3 dark-btn"
            iconPosition="after"
            icon={<SvgRenderer url={Close.src} />}
            onClick={closeModal}
          />
        </div>
      </ReactModal>
    </>
  );
};

export default TabsWithSlider;
