"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import FadeAnim from "../FadeAnim";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, EffectFade, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { Swiper as SwiperType } from "swiper/types";
import SliderNavigation from "@/components/SliderNavigation";
import LineUpAnim from "../LineUpAnim";

interface Item {
  email?: string;
  emailLabel?: string;
  image?: string;
  imageLqip?: string;
  website?: string;
  websiteLabel?: string;
  title?: string;
}

interface DescriptionChild {
  text: string;
  marks?: string[];
}

interface DescriptionBlock {
  _key: string;
  _type: string;
  style?: string;
  children: DescriptionChild[];
}

interface IAdvisor {
  title?: string;
  key?: string | null;
  description?: DescriptionBlock[];
  isSlider?: boolean | null;
  isExpandedEnable?: boolean | null;
  items: Item[];
}

interface GetInTouchProps {
  data: {
    _type: string;
    advisors: IAdvisor[];
    title: string;
  };
}

const GetInTouch = ({ data }: GetInTouchProps) => {

  const [sliderStates, setSliderStates] = useState<{
    [key: number]: { isBeginning: boolean; isEnd: boolean };
  }>({});

  const handleSlideChange = (index: number, swiper: SwiperType) => {
    const newSliderStates = {
      ...sliderStates,
      [index]: {
        isBeginning: swiper.isBeginning,
        isEnd: swiper.isEnd,
      },
    };
    setSliderStates(newSliderStates);
  };

  // ✅ Store refs per index
  const swiperRefs = useRef<{ [key: number]: React.MutableRefObject<any> }>({});

  return (
    <section className="advisorsSection sec-bottom-padding" id={data?._type}>
      <div className="container">
        {data?.title && (
          <LineUpAnim >
            <h2 className="advisorsHeading display-2">{data?.title}</h2>
          </LineUpAnim>
        )}
        {data?.advisors?.map((item, index) => {
          const uniqueId = `slider-${index}`;
          const { isBeginning = true, isEnd = false } =
            sliderStates[index] || {};

          // ✅ Ensure ref exists for this index
          if (!swiperRefs.current[index]) {
            swiperRefs.current[index] = React.createRef();
          }

          return (
            <div
              key={index}
              className="advisorsSliderWrapper"
              id={`${item?.key}`}
            >
              <FadeAnim variant="fadeUp" className="anim-wh-auto">
                {item?.title && (
                  <h3 className="heading3 advisorsSliderHeading">
                    {item?.title}
                  </h3>
                )}
                {item?.description && Array.isArray(item.description) ? (
                  <p className="advisorsSliderText body1">
                    {item.description[0]?.children
                      ?.map((child: any) => child.text)
                      .join(" ")}
                  </p>
                ) : null}
              </FadeAnim>

              <div className="advisorsSlider">
                {item?.isSlider ? (
                  // ✅ Slider mode
                  <Swiper
                    // loop={true}
                    ref={swiperRefs.current[index]} // keep ref only
                    slidesPerView={0.9}
                    pagination={{
                      el: `.custom-pagination-${uniqueId}`,
                      type: "progressbar",
                    }}
                    navigation={{
                      nextEl: `.custom-next-${uniqueId}`,
                      prevEl: `.custom-prev-${uniqueId}`,
                    }}
                    onSlideChange={(swiper) => handleSlideChange(index, swiper)}
                    modules={[EffectFade, Pagination, Navigation, Autoplay]}
                    breakpoints={{
                      600: { slidesPerView: 1.8 },
                      992: { slidesPerView: 2.91 },
                      1281: { slidesPerView: 2.87 },
                      1681: { slidesPerView: 2.92 },
                    }}
                  >
                    {item.items
                      .reduce((acc: Item[][], curr, idx) => {
                        if (idx % 2 === 0) {
                          acc.push([curr]);
                        } else {
                          acc[acc.length - 1].push(curr);
                        }
                        return acc;
                      }, [])
                      .map((chunk, slideIndex) => (
                        <SwiperSlide key={slideIndex}>
                          <FadeAnim variant="fadeUp" className="anim-wh-auto">
                            <div className="advisorsSlide">
                              {chunk.map((slideItem, chunkIndex) => (
                                <div
                                  className="advisorsSlideWrapper"
                                  key={chunkIndex}
                                >
                                  {slideItem?.image && (
                                    <div className="advisorLogo">
                                      <Image
                                        src={slideItem.image}
                                        alt={slideItem.title || "logo"}
                                        quality={100}
                                        className="advisorLogoImg"
                                        placeholder={slideItem?.imageLqip ? "blur" : "empty"}
                                        blurDataURL={slideItem?.imageLqip}
                                        fill
                                      />
                                    </div>
                                  )}
                                  <div className="advisorLinks">
                                    {slideItem?.title && (
                                      <p className="title body3">
                                        {slideItem.title}
                                      </p>
                                    )}
                                    {slideItem?.website &&
                                      slideItem?.websiteLabel && (
                                        <a
                                          className="links body3"
                                          href={slideItem.website}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          {slideItem.websiteLabel}
                                        </a>
                                      )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </FadeAnim>
                        </SwiperSlide>
                      ))}
                  </Swiper>
                ) : item?.isExpandedEnable ? (
                  <>
                    <FadeAnim variant="fadeUp" className="anim-wh-auto">
                      {item.items.map((slideItem, idx) => (
                        <div className="advisorsContent" key={idx}>
                          {slideItem?.image && (
                            <div className="advisorsLogoWrapper">
                              <Image
                                src={slideItem.image}
                                alt={slideItem.title || "logo"}
                                fill
                                className="advisorsLogo"
                              />
                            </div>
                          )}
                          <div className="advisorsContentText">
                            {slideItem?.title && (
                              <p className="advisorsText body3">{slideItem.title}</p>
                            )}
                            {slideItem?.website && slideItem?.websiteLabel && (
                              <a
                                className="advisorsText body3"
                                href={slideItem.website}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {slideItem.websiteLabel}
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </FadeAnim>


                  </>) : (
                  // ❌ Static grid mode
                  <FadeAnim variant="fadeUp" className="anim-wh-auto">
                    <div className="advisorsStaticGrid">
                      {item.items.map((slideItem, idx) => (
                        <div className="advisorsSlideWrapper" key={idx}>
                          {slideItem?.image && (
                            <div className="advisorLogo">
                              <Image
                                src={slideItem.image}
                                alt={slideItem.title || "logo"}
                                quality={100}
                                className="advisorLogoImg"
                                fill
                              />
                            </div>
                          )}
                          <div className="advisorLinks">
                            {slideItem?.title && (
                              <p className="title body3">{slideItem.title}</p>
                            )}
                            {slideItem?.website && slideItem?.websiteLabel && (
                              <a
                                className="links body3"
                                href={slideItem.website}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {slideItem.websiteLabel}
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </FadeAnim>

                )}

                {/* ✅ Pass the swiper ref to SliderNavigation */}
                {item?.isSlider && (
                  <SliderNavigation
                    swiperRef={swiperRefs.current[index]}
                    totalSlides={Math.ceil(item.items.length / 2)}
                    disableOnEdges={false}
                    className={`custom-nav-${uniqueId}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default GetInTouch;
