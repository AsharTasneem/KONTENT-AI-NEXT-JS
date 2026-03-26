"use client";

import React, { useMemo } from "react";
import "swiper/css";
import "swiper/css/pagination";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import Image from "next/image";
import FadeAnim from "../FadeAnim";

interface Partner {
  images: string[];            // array of image URLs
  imagesLqip?: string[];       // optional LQIP array aligned to images
  title?: string;
  subTitle?: string;
}

interface Props {
  data: {
    _type: string;
    partners?: Partner[];
  };
}

/** Simple viewport width hook */
function useViewportWidth() {
  const [w, setW] = React.useState<number>(() =>
    typeof window === "undefined" ? 0 : window.innerWidth
  );
  React.useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return w;
}

/** SlidesPerView resolver matching Swiper breakpoints */
function useSlidesPerView(width: number) {
  // Keep in sync with Swiper's breakpoints below
  return useMemo(() => {
    if (width >= 1681) return 6;
    if (width >= 1281) return 5;
    if (width >= 992) return 5;
    if (width >= 600) return 3;
    return 3;
  }, [width]);
}

const OurPartners: React.FC<Props> = ({ data }) => {
  const vw = useViewportWidth();
  const currentSpv = useSlidesPerView(vw);

  return (
    <section className="partners sec-padding" id={data?._type}>
      <div className="container">
        <FadeAnim
          variant="fadeUp"
          isRotate={true}
          className="anim-wh-auto-timeline"
        >
          {data?.partners?.map((item, index) => {
            const totalSlides = item?.images?.length ?? 0;
            const shouldLoop = totalSlides > currentSpv;

            return (
              <div className="partners-slider" key={index}>
                <div className="partners-headingWrapper">
                  {item?.title && (
                    <h3 className="partners-heading heading3">{item.title}</h3>
                  )}
                  {item?.subTitle && (
                    <h3 className="partners-subHeading heading3">
                      {item.subTitle}
                    </h3>
                  )}
                </div>

                <div className="slider__wrapper animate animate-in-inline">
                  <div className="slider__container">
                    <Swiper
                      modules={[Autoplay, Pagination]}
                      className="partners--slider"
                      // Only autoplay when looping
                      autoplay={
                        shouldLoop
                          ? {
                              delay: 0,
                              disableOnInteraction: false,
                              pauseOnMouseEnter: false,
                            }
                          : undefined
                      }
                      slidesPerView={3}
                      speed={3000}
                      spaceBetween={13}
                      loop={shouldLoop}
                      resistance={false}
                      resistanceRatio={0}
                      allowTouchMove={shouldLoop}
                      freeMode={false}
                      breakpoints={{
                        600: { slidesPerView: 3, spaceBetween: 47 },
                        992: { slidesPerView: 5, spaceBetween: 43 },
                        1281: { slidesPerView: 5, spaceBetween: 44 },
                        1681: { slidesPerView: 6, spaceBetween: 80 },
                      }}
                      pagination={{
                        el: `.partners--progress-${index}`,
                        type: "progressbar",
                      }}
                    >
                      {item?.images?.map((image, imgIdx) => (
                        <SwiperSlide key={imgIdx} className="slider--item">
                          <div className="partners-card">
                            <Image
                              src={image}
                              alt={item?.subTitle ?? "partner-logo"}
                              fill
                              priority
                              placeholder={
                                Array.isArray(item?.imagesLqip) &&
                                item.imagesLqip[imgIdx]
                                  ? "blur"
                                  : "empty"
                              }
                              blurDataURL={
                                Array.isArray(item?.imagesLqip)
                                  ? item.imagesLqip[imgIdx]
                                  : undefined
                              }
                              className="partner-logo"
                            />
                          </div>
                        </SwiperSlide>
                      ))}
                    </Swiper>

                    <div className="swiper-controls-wrapper">
                      <div className="swiper__controls">
                        <div className="progress partners-progress-bar">
                          <div
                            className={`common-progressbar partners--progress-${index}`}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </FadeAnim>
      </div>
    </section>
  );
};

export default OurPartners;
