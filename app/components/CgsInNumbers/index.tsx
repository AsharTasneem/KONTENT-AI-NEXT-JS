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
import tengeLogo from "../../../public/svg/tengeLogo.svg";
import { useParams } from "next/navigation";
import SliderNavigation from "@/components/SliderNavigation";
import LineUpAnim from "../LineUpAnim";


interface IStats {
  title: string;
  image: string;
  imageLqip: string;
  text: string;
  preImage?: string;
  isPreTextSmall?: boolean;
  preText?: string;
  isPostTextSmall?: boolean;
  postText?: string;
  preTextSize?: string;
  postTextSize?: string;
}
interface IInvestmentData {
  _type: string;
  heading: string;
  items?: IStats[];
}

const CgsInNumbers = ({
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


  return (
    <section className="sec-padding cgsSection" id={data?._type}>
      <div className="container">
        {data?.heading && <div className="cgsTitle">
          <LineUpAnim >
            <h3 className="heading3">{data?.heading}</h3>
          </LineUpAnim>
        </div>}

        <div className="cgsSlider">
          <Swiper
            slidesPerView={1.35}
            className="slider-wrapper"
            spaceBetween={isMobile ? 20 : isTablet ? 30 : 40}
            ref={swiperRef}
            speed={700}
            loop={true}
            onSlideChange={handleSlideChange}
            onInit={(swiper) => {
              handleSlideChange(swiper);
              // Refresh GSAP ScrollTrigger after Swiper mounts slides so FadeAnim triggers
              setTimeout(() => {
                import('gsap/dist/ScrollTrigger').then(({ default: ScrollTrigger }) => {
                  ScrollTrigger.refresh(true);
                });
              }, 100);
            }}
            allowTouchMove={true}
            breakpoints={{
              601: {
                slidesPerView: 2.65,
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
                      >

                        <div className="cgsCardContent">
                          {item?.image && <Image
                            src={item?.image}
                            alt="card-bg-image"
                            layout="fill"
                            unoptimized
                            // priority={true}
                            placeholder={item?.imageLqip ? "blur" : "empty"}
                            blurDataURL={item?.imageLqip}
                            className="cgsCardImg"
                          />}
                          {item?.title && <h2 className="cgsCardTitle heading2">
                            {item?.title}
                          </h2>}
                          <span className="cgsCardValues">
                            {item?.preImage && <SvgRenderer url={item?.preImage} className="currencyLogo" />}

                            {item?.preText && (
                              <p
                                className={item.preTextSize === "sm" ? "body3 smallText" : item.preTextSize === "md" ? "heading2 mdText" : "display-3"
                                }
                              >
                                {item.preText}
                              </p>
                            )}
                            {/* {item?.preText && item?.isPreTextSmall ? (
                              <p className="body3 smallText">{item.preText}</p>
                            ) : item?.preText ? (
                              <h3 className="display-3">{item.preText}</h3>
                            ) : null} */}

                            {item?.text && <h3 className="display-3">
                              {item?.text}
                            </h3>}
                            {item?.postText && (
                              <p
                                className={item.postTextSize === "sm" ? "body3 smallText" : item.postTextSize === "md" ? "heading2 mdText" : "display-3"
                                }
                              >
                                {item.postText}
                              </p>
                            )}
                            {/* {item?.postText && item?.isPostTextSmall ? (
                              <p className="body3 smallText">{item.postText}</p>
                            ) : item?.postText ? (
                              <h3 className="display-3">{item.postText}</h3>
                            ) : null} */}
                          </span>
                        </div>

                      </div>
                    </FadeAnim>
                  </SwiperSlide>
                );
              })}
          </Swiper>

          <SliderNavigation
            swiperRef={swiperRef}
            totalSlides={data?.items?.length ?? 0}
            disableOnEdges={false}
            variant="light"
          />

        </div>
      </div>

    </section>
  );
};

export default CgsInNumbers;
