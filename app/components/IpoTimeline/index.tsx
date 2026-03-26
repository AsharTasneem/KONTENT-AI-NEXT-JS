'use client';
import React, { useRef, useEffect } from "react";
import { Swiper as SwiperType } from "swiper/types";
import Swiper from "swiper"; // core
import "swiper/css";
import SliderNavigation from "../SliderNavigation";

interface TimelineItem {
  title: string;
  date: string;
  subtitle: string | null;
  dateToBeConfirmedTitle?: string;
  isFeatured: boolean;
  _key: string;
}

interface IpoTimelineProps {
  data: {
    timelineTitle: string;
    timelines: TimelineItem[];
    _type: string;
  };
}

const IpoTimeline = ({ data }: IpoTimelineProps) => {
  const today = new Date().toISOString().split("T")[0];
  const swiperRef = useRef<SwiperType | null>(null);

  useEffect(() => {
    if (!swiperRef.current) {
      swiperRef.current = new Swiper(".timeline--slider", {
        slidesPerView: 3,
        spaceBetween: 20,
        navigation: false, // ❌ no default controls
        // scrollbar: {
        //   el: ".timeline--scrollbar",
        //   draggable: true,
        // },
      });
    }
  }, []);

  return (
    <section
      className="timeline section pb-0 scroll--section"
      id="timelineSection"
    >
      <div className="title__wrapper">
        <h3 className="titles title--50 clr-blue-txt animate animate-up animate-delay-100">
          {data?.timelineTitle}
        </h3>
      </div>

      <div className="slider__wrapper">
        <div className="slider__container">
          <div className="swiper card__slider timeline--slider">
            <div className="swiper-wrapper custom--cursor">
              {data?.timelines?.length > 0 &&
                data.timelines.map((item, index) => {
                  if (!item.subtitle && item.date) {
                    const date = new Date(item.date);
                    const day = date.getDate();
                    const month = date.toLocaleString("en", {
                      month: "long",
                    });
                    const year = date.getFullYear();
                    const todayDate = new Date(today);

                    const isCurrentEvent =
                      new Date(date) <= todayDate &&
                      (new Date(data.timelines[index + 1]?.date) > todayDate ||
                        !data.timelines[index + 1]?.date);

                    return (
                      <div
                        className={`swiper-slide slider--item ${isCurrentEvent ? "active" : ""
                          }`}
                        key={item._key}
                        data-swiper={index}
                      >
                        <figure className="animate animate-in-inline">
                          <div className={isCurrentEvent ? "content" : ""}>
                            <p>{item.title}</p>
                            <i></i>
                          </div>
                          <div className="date">
                            <span className="day">{day}</span>
                            <span className="date-sub-para">
                              {month} {year}
                            </span>
                          </div>
                        </figure>
                      </div>
                    );
                  } else if (item.subtitle) {
                    return (
                      <div
                        className={`swiper-slide slider--item ${item.isFeatured ? "active" : ""
                          }`}
                        key={item._key}
                        data-swiper={index}
                      >
                        <figure className="animate animate-in-inline">
                          <div className="content">
                            <p>{item.title}</p>
                            <i></i>
                          </div>
                          <div className="date">
                            <span className="date-sub-para">
                              {item.subtitle}
                            </span>
                          </div>
                        </figure>
                      </div>
                    );
                  }
                  return null;
                })}
            </div>
          </div>
        </div>

        {/* ✅ Custom navigation */}
        <SliderNavigation
          swiperRef={swiperRef}
          totalSlides={data?.timelines.length}
          disableOnEdges={false}
        />
      </div>
    </section>
  );
};

export default IpoTimeline;
