"use client";
import React, { JSX, useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperType } from "swiper/types";
import Image from "next/image";
import FadeAnim from "../FadeAnim";
import SvgRenderer from "../SvgImage";
import UseMediaQuery from "../UseMediaQuery";
import { useParams } from "next/navigation";
import SliderNavigation from "@/components/SliderNavigation";
import { PortableText } from "@/app/lib/portableText";
import LineUpAnim from "../LineUpAnim";

interface IStats {
  title: string;
  image: string;
  imageLqip: string;
  description: any;
}
interface IInvestmentData {
  _type: string;
  title: string;
  heading: string;
  description: any;
  items: IStats[];
}

const GrowthStrategy = ({
  data,
}: {
  data: IInvestmentData;
}): JSX.Element => {
  const params = useParams();
  const locale: string = params.locale == "ar" ? "ar" : "en";
  const isRtl = locale === "ar";
  const swiperRef = useRef<any>(null);
  const isTablet = UseMediaQuery("(max-width: 991px)");
  const isMobile = UseMediaQuery("(max-width: 600px)");
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const [shouldDisableArrows, setShouldDisableArrows] = useState(false);

  // Create refs for each card's title and values
  const titleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const valuesRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Store individual heights for each card
  const [cardHeights, setCardHeights] = useState<{ titleHeight: number; valuesHeight: number }[]>([]);
  const [hoverStates, setHoverStates] = useState<boolean[]>([]);

  // Initialize hover states and refs arrays with proper length
  useEffect(() => {
    if (data?.items?.length) {
      setHoverStates(new Array(data.items.length).fill(false));
      setCardHeights(new Array(data.items.length).fill({ titleHeight: 0, valuesHeight: 0 }));
      titleRefs.current = new Array(data.items.length).fill(null);
      valuesRefs.current = new Array(data.items.length).fill(null);
    }
  }, [data?.items?.length]);

  // Calculate heights for each card individually
  useEffect(() => {
    if (data?.items?.length && titleRefs.current.length && valuesRefs.current.length) {
      const newCardHeights = data.items.map((_, index) => {
        const titleElement = titleRefs.current[index];
        const valuesElement = valuesRefs.current[index];

        return {
          titleHeight: titleElement ? titleElement.offsetHeight : 0,
          valuesHeight: valuesElement ? valuesElement.offsetHeight : 0,
        };
      });

      setCardHeights(newCardHeights);
    }
  }, [data?.items, titleRefs.current, valuesRefs.current]);

  // Recalculate heights on resize
 useEffect(() => {
  if (!data?.items?.length) return;

  let resizeTimer: NodeJS.Timeout;

  const handleResize = () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      // Wait one animation frame for layout to settle
      requestAnimationFrame(() => {
        const newHeights = data.items.map((_, index) => {
          const titleEl = titleRefs.current[index];
          const valuesEl = valuesRefs.current[index];
          return {
            titleHeight: titleEl?.offsetHeight || 0,
            valuesHeight: valuesEl?.offsetHeight || 0,
          };
        });

        setCardHeights(newHeights);
        // console.log("✅ resize recalculated accurately");
      });
    }, 150); // slightly higher debounce ensures stable layout
  };

  window.addEventListener("resize", handleResize);
  return () => {
    clearTimeout(resizeTimer);
    window.removeEventListener("resize", handleResize);
  };
}, [data?.items]);


  useEffect(() => {
    if (swiperRef.current && swiperRef.current.swiper) {
      // Call handleSlideChange with the current swiper instance
      handleSlideChange(swiperRef.current.swiper);
    }
  }, [isMobile, isTablet]);

  const slidesPerView = isMobile ? 2 : 3;

  // Function to check if arrow buttons should be disabled
  const checkArrowDisable = (swiper: SwiperType) => {
    const totalSlides = swiper.slides.length; // Total number of slides
    if (totalSlides <= slidesPerView) {
      setShouldDisableArrows(true);
    } else {
      setShouldDisableArrows(false);
    }
  };

  const handleSlideChange = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    checkArrowDisable(swiper);
  };

  // Improved hover handlers with better state management
  const handleMouseEnter = (index: number) => {
    setHoverStates(prevStates => {
      const newStates = [...prevStates];
      newStates[index] = true;
      return newStates;
    });
  };

  const handleMouseLeave = (index: number) => {
    setHoverStates(prevStates => {
      const newStates = [...prevStates];
      newStates[index] = false;
      return newStates;
    });
  };

  const handleTouchToggle = (index: number) => {
    if (isMobile || isTablet) {
      setHoverStates(prevStates => {
        const newStates = new Array(prevStates.length).fill(false); // Reset all to false

        // If the clicked card was already active, keep it closed
        // If it wasn't active, open it (and close all others)
        if (!prevStates[index]) {
          newStates[index] = true;
        }

        return newStates;
      });
    }
  };

  return (
    <section className="sec-top-padding strategySection" id={data?._type}>
      <div className="container">
        <div className="secHeader">
          {data?.heading &&
            <LineUpAnim >
              <h3 className="heading3 subTitle">{data?.heading}</h3>
            </LineUpAnim>
          }
          <div className="contentBox">
            <div className="titleBox">
              {data?.title &&
                <LineUpAnim >
                  <h2 className="display-2 title">{data?.title}</h2>
                </LineUpAnim>
              }
            </div>
            {data?.description && <div className="dsecriptionBox">
              <LineUpAnim >
                <div className="body2 description">
                  <PortableText value={data?.description} />
                </div>
              </LineUpAnim>
            </div>}
          </div>
        </div>

        <div className="strategySlider"> 
          <Swiper
            slidesPerView={1}
            className="slider-wrapper"
            spaceBetween={isMobile ? 20 : isTablet ? 30 : 40}
            ref={swiperRef}
            speed={700}
            loop={true}
            onSlideChange={handleSlideChange}
            onInit={(swiper) => handleSlideChange(swiper)}
            allowTouchMove={true}
            breakpoints={{
              601: {
                slidesPerView: 2,
              },
              992: {
                slidesPerView: 4,
              },
              1280: {
                slidesPerView: 4,
              },
              1680: {
                slidesPerView: 4,
              },
            }}
          >
            {data?.items &&
              data?.items?.length > 0 &&
              data?.items?.map((item: IStats, index) => {
                const currentCardHeight = cardHeights[index] || { titleHeight: 0, valuesHeight: 0 };

                return (
                  <SwiperSlide
                    className="cgsSlide"
                    key={index}
                  >
                    <FadeAnim
                      variant="fadeUp"
                      isRotate={true}
                      className="anim-wh-auto-timeline"
                      animationDelay={`${index * 0.2}`} // mutliply by index
                    >
                      <div
                        className={`cgsCard`}
                        onMouseEnter={() => handleMouseEnter(index)}
                        onMouseLeave={() => handleMouseLeave(index)}
                        onClick={() => handleTouchToggle(index)}
                      // onTouchStart={() => handleTouchToggle(index)}
                      >
                        <div className="cgsCardContent">
                          {item?.image && <Image
                            src={item?.image}
                            alt="card-bg-image"
                            layout="fill"
                            // priority={true}
                            unoptimized
                            placeholder={item?.imageLqip ? "blur" : "empty"}
                            blurDataURL={item?.imageLqip}
                            className="cgsCardImg"
                          />}
                          {item?.title && <h2
                            ref={(el) => { titleRefs.current[index] = el; }}
                            className="cgsCardTitle heading3"
                            style={{
                              transform: isMobile || isTablet ? "translateY(0)" : hoverStates[index] ? "translateY(0)" : `translateY(${currentCardHeight.valuesHeight + 4}px)`,
                            }}>
                            {item?.title}
                          </h2>}
                          {item?.description &&
                            <span
                              className="cgsCardValues body4"
                              ref={(el) => { valuesRefs.current[index] = el; }}
                              style={{
                                transform: isMobile || isTablet ? "translateY(0)" : hoverStates[index] ? "translateY(0)" : `translateY(${currentCardHeight.valuesHeight + 12}px)`,
                                // opacity: hoverStates[index] ? "1" : `0`,
                              }}
                            >
                              <p className="body4">{item?.description} </p>
                            </span>}
                        </div>
                      </div>
                    </FadeAnim>
                  </SwiperSlide>
                );
              })}
          </Swiper>

          <SliderNavigation
            swiperRef={swiperRef}
            totalSlides={data?.items?.length}
            disableOnEdges={false}
          />
        </div>
      </div>
    </section >
  );
};

export default GrowthStrategy;
