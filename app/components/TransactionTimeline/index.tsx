"use client";
import React, { JSX, useEffect, useRef, useState } from "react";
import { PortableText, PortableTextBlock } from "@/app/lib/portableText";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import UseMediaQuery from "../UseMediaQuery";
import SvgRenderer from "../SvgImage";
import chevronRight from "../../../public/svg/chevron-right.svg";
import chevronLeft from "../../../public/svg/chevron-left.svg";
import { Swiper as SwiperType } from "swiper/types";
import { useParams } from "next/navigation";
import FadeAnim from "../FadeAnim";
import SliderNavigation from "@/components/SliderNavigation";
import LineUpAnim from "../LineUpAnim";

interface IStats {
  title: string;
  subtitle: string;
  subText: string;
  date: string;
  endDate?: string
  isFeatured: boolean;
}
interface IInvestmentData {
  _type: string;
  title: string;
  stats: IStats[];
}

const TransactionTimeline = ({
  data,
}: {
  data: IInvestmentData;
}): JSX.Element => {
  const params = useParams();
  const locale: string = params.locale == "ar" ? "ar" : "en";
  const isRtl = locale === "ar";
  const swiperRef = useRef<any>(null);
  const isTablet = UseMediaQuery("(max-width: 1680px)");
  const isMobile = UseMediaQuery("(max-width: 767px)");
  const today = new Date().toISOString().split("T")[0];
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [currentEventIndex, setCurrentEventIndex] = useState<number | null>(
    null
  );
  const [shouldDisableArrows, setShouldDisableArrows] = useState(false);

  useEffect(() => {
    if (currentEventIndex !== null) {
      goToCurrentEvent();
    }
  }, [currentEventIndex]);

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
  const goToCurrentEvent = () => {
    if (swiperRef.current && currentEventIndex !== null) {
      swiperRef.current.swiper.slideTo(currentEventIndex, 700); // Go to the slide with the current event
    }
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

  const getMonthName = (date: Date): string => {
    const options: Intl.DateTimeFormatOptions = { month: "long" };
    return new Intl.DateTimeFormat(isRtl ? "ar-EG" : "en-US", options).format(date);
  };
  
  const formatDate = (
    startDate: Date,
    endDate?: Date,
  ) => {
    const startDay = startDate.getDate();
    const startMonth = getMonthName(startDate);
    const startYear = startDate.getFullYear();
  
    let formattedDate = isRtl
      ? `${startDay} ${startMonth} ${startYear}`
      : `${startMonth} ${startDay}, ${startYear}`;
  
    if (endDate) {
      const endDay = endDate.getDate();
      const endMonth = getMonthName(endDate);
      const endYear = endDate.getFullYear();
  
      if (startYear === endYear) {
        if (startMonth === endMonth) {
          formattedDate = isRtl
            ? `${startDay}-${endDay} ${startMonth} ${startYear}`
            : `${startMonth} ${startDay}-${endDay}, ${startYear}`;
        } else {
          formattedDate = isRtl
            ? `${startDay} ${startMonth} - ${endDay} ${endMonth} ${startYear}`
            : `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${startYear}`;
        }
      } else {
        formattedDate = isRtl
          ? `${startDay} ${startMonth} ${startYear} - ${endDay} ${endMonth} ${endYear}`
          : `${startMonth} ${startDay}, ${startYear} - ${endMonth} ${endDay}, ${endYear}`;
      }
    }
  
    return formattedDate;
  };
  

  // console.log('data',data);
  
  return (
    <section className="sec-padding transactionTimeline" id={data?._type} >
      <div className="container">
        {data?.title &&
          <div className="timelineTitle">
            <LineUpAnim >
              <h2 className="display-2">{data?.title}</h2>
            </LineUpAnim>
          </div>
        }
      </div>
      <div className="timelineSlider">
        <div className="container">
          <Swiper
            // slidesPerView={1.4}
            slidesPerView={1}
            className="slider-wrapper"
            ref={swiperRef}
            speed={700}
            // loop={true}
            onSlideChange={handleSlideChange}
            onInit={(swiper) => handleSlideChange(swiper)}
            allowTouchMove={true}
          // breakpoints={{
          //   600: {
          //     slidesPerView: 2.65,
          //   },
          //   992: {
          //     slidesPerView: 4.3,
          //   },
          //   1281: {
          //     slidesPerView: 4.2,
          //   },
          //   1681: {
          //     slidesPerView: 4.9,
          //   },
          // }}
          >
            {data?.stats &&
              data?.stats?.length > 0 &&
              data?.stats?.map((item: IStats, index) => {
                const startDate = new Date(item.date);
                const startDay = startDate.getDate();
                const startMonth = getMonthName(startDate);
                const startYear = startDate.getFullYear();

                // let formattedDate = `${startMonth} ${startDay}, ${startYear}`;
                const formattedDate = formatDate(
                  new Date(item.date),
                  item.endDate ? new Date(item.endDate) : undefined,
                );

                if (item?.endDate) {
                  const endDate = new Date(item?.endDate);
                  const endDay = endDate.getDate();
                  const endMonth = getMonthName(endDate);
                  const endYear = endDate.getFullYear();

                  // if (startYear === endYear) {
                  //   if (startMonth === endMonth) {
                  //     // Case 1: Same month + same year
                  //     formattedDate = `${startMonth} ${startDay}-${endDay}, ${startYear}`;
                  //   } else {
                  //     // Case 2: Different months but same year
                  //     formattedDate = `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${startYear}`;
                  //   }
                  // } else {
                  //   // Case 3: Different years
                  //   formattedDate = `${startMonth} ${startDay}, ${startYear} - ${endMonth} ${endDay}, ${endYear}`;
                  // }
                }

                if (!item.isFeatured && item.date) {
                  const todayDate = new Date(today);
                  const isCurrentEvent =
                    new Date(startDate) <= todayDate &&
                    (new Date(data.stats[index + 1]?.date) > todayDate ||
                      !data.stats[index + 1]?.date);

                  if (isCurrentEvent && currentEventIndex === null) {
                    setCurrentEventIndex(index);
                  }

                  return (
                    <SwiperSlide className="timelineSlide" key={index}>
                      <div className={`timelineCard ${isCurrentEvent ? "active" : ""}`}>
                        <FadeAnim
                          variant="fadeUp"
                          isRotate={true}
                          className="anim-wh-auto-timeline"
                          animationDelay={`${index * 0.2}`}
                        >
                          <div className="timelineCardContent">
                            <div className="timelineCardWrapper">
                              <p className="body3 timelineDate">{formattedDate}</p>
                              <h3 className="heading3 timelineCardTitle">
                                {item.title}
                              </h3>
                            </div>

                            <h1 className="heading1 timelineCardNum">
                              {item.subtitle}
                            </h1>
                          </div>
                        </FadeAnim>
                      </div>
                    </SwiperSlide>
                  );
                } else if (item?.isFeatured || item?.subText) {
                  return (
                    <SwiperSlide className="slide-box timelineSlide" key={index}>
                      <div
                        className={`timelineCard ${item.isFeatured ? "active" : ""}`}
                      >
                        <FadeAnim
                          variant="fadeUp"
                          isRotate={true}
                          className="anim-wh-auto-timeline"
                          animationDelay={`${index * 0.2}`}
                        >
                          <div className="timelineCardContent">
                            <div className="timelineCardWrapper">
                              <p className="body3 timelineDate">{item?.subText}</p>
                              <h3 className="heading3 timelineCardTitle">
                                {item.title}
                              </h3>
                            </div>

                            <h1 className="heading1 timelineCardNum">
                              {item.subtitle}
                            </h1>
                          </div>
                        </FadeAnim>
                      </div>
                    </SwiperSlide>
                  );
                }
                return null;
              })}

          </Swiper>

          <div className="">
            <SliderNavigation
              swiperRef={swiperRef}
              totalSlides={data.stats.length}
              disableOnEdges={true}
              variant="light"
            />
          </div>

        </div>
      </div>

    </section>
  );
};

export default TransactionTimeline;
