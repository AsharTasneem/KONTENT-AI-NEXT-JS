// "use client";
// import { useEffect, useState } from "react";
// import { Swiper as SwiperType } from "swiper/types";
// import SvgRenderer from "../SvgImage";
// import sliderArrow from "../../../public/svg/sliderArrow.svg";

// interface SliderNavigationProps {
//   swiperRef: React.MutableRefObject<any>;
//   totalSlides: number;
//   disableOnEdges?: boolean;
//   className?: string;
//   variant?: "dark" | "light"; // new prop
// }

// const SliderNavigation = ({
//   swiperRef,
//   totalSlides,
//   disableOnEdges = true,
//   variant = "dark",
//   className = "",
// }: SliderNavigationProps) => {
//   const [currentSlide, setCurrentSlide] = useState(1);
//   const [isBeginning, setIsBeginning] = useState(true);
//   const [isEnd, setIsEnd] = useState(false);
//   const [activeSlash, setActiveSlash] = useState(1);

//   const updateSlashes = (slide: number) => {
//     if (totalSlides <= 1) {
//       setActiveSlash(1);
//       return;
//     }

//     const progress = (slide - 1) / (totalSlides - 1);

//     if (progress === 1) {
//       setActiveSlash(3);
//     } else if (progress >= 0.5) {
//       setActiveSlash(2);
//     } else {
//       setActiveSlash(1);
//     }
//   };

//   const handleSlideChange = (swiper: SwiperType) => {
//     const slideIndex = swiper.realIndex + 1;
//     setCurrentSlide(slideIndex);
//     setIsBeginning(swiper.isBeginning);
//     setIsEnd(swiper.isEnd);
//     updateSlashes(slideIndex);
//   };

//   const handlePrev = () => {
//     swiperRef.current?.swiper.slidePrev();
//   };

//   const handleNext = () => {
//     swiperRef.current?.swiper.slideNext();
//   };

//   useEffect(() => {
//     const swiper = swiperRef.current?.swiper;
//     if (swiper) {
//       handleSlideChange(swiper);
//       swiper.on("slideChange", () => handleSlideChange(swiper));
//     }
//     return () => {
//       if (swiper) {
//         swiper.off("slideChange", () => handleSlideChange(swiper));
//       }
//     };
//   }, [swiperRef, totalSlides]);

//   return (
//     <div className={`navigation-slider-arrows ${className} ${variant}`}>
//       <span className="slashes-wrapper">
//         <span className={`slider-slash ${activeSlash >= 1 ? "active" : ""}`}></span>
//         <span className={`slider-slash ${activeSlash >= 2 ? "active" : ""}`}></span>
//         <span className={`slider-slash ${activeSlash >= 3 ? "active" : ""}`}></span>
//       </span>

//       {/* Left Button */}
//       <button
//         className={`slider-btn rotate-left ${disableOnEdges && isBeginning ? "disabled" : ""}`}
//         onClick={handlePrev}
//       >
//         <SvgRenderer url={sliderArrow.src} className="btn-svg-box" />
//       </button>

//       {/* Counter with 3 slashes */}
//       <div className="slider-counter">
//         <span className="current-slide body4">
//           {String(currentSlide).padStart(2, "0")}
//         </span>
//         -
//         <span className="total-slides body4">
//           {String(totalSlides).padStart(2, "0")}
//         </span>
//       </div>

//       {/* Right Button */}
//       <button
//         className={`slider-btn rotate-right ${disableOnEdges && isEnd ? "disabled" : ""}`}
//         onClick={handleNext}
//       >
//         <SvgRenderer url={sliderArrow.src} className="btn-svg-box" />
//       </button>
//     </div>
//   );
// };

// export default SliderNavigation;
"use client";
import { useEffect, useState } from "react";
import { Swiper as SwiperType } from "swiper/types";
import SvgRenderer from "../SvgImage";
import sliderArrow from "../../../public/svg/sliderArrow.svg";

interface SliderNavigationProps {
  swiperRef: React.MutableRefObject<any>;
  totalSlides: number;
  disableOnEdges?: boolean;
  className?: string;
  variant?: "dark" | "light";
}

const SliderNavigation = ({
  swiperRef,
  totalSlides,
  disableOnEdges = true,
  className = "",
  variant = "dark",
}: SliderNavigationProps) => {
  const [currentSlide, setCurrentSlide] = useState(1);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [activeSlash, setActiveSlash] = useState(1);
  const [isOverflowing, setIsOverflowing] = useState(true); // 👈 new state

  const updateSlashes = (slide: number) => {
    if (totalSlides <= 1) {
      setActiveSlash(1);
      return;
    }

    const progress = (slide - 1) / (totalSlides - 1);
    if (progress === 1) setActiveSlash(3);
    else if (progress >= 0.5) setActiveSlash(2);
    else setActiveSlash(1);
  };

  const handleSlideChange = (swiper: SwiperType) => {
    const slideIndex = swiper.realIndex + 1;
    setCurrentSlide(slideIndex);
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    updateSlashes(slideIndex);
  };

  const handlePrev = () => {
    swiperRef.current?.swiper.slidePrev();
  };

  const handleNext = () => {
    swiperRef.current?.swiper.slideNext();
  };

  useEffect(() => {
    const swiper = swiperRef.current?.swiper;
    if (swiper) {
      handleSlideChange(swiper);
      swiper.on("slideChange", () => handleSlideChange(swiper));

      // 👇 check if slider overflows
      const checkOverflow = () => {
        if (!swiper.el) return;
        const wrapper = swiper.wrapperEl;
        const totalWidth = wrapper.scrollWidth;
        const containerWidth = swiper.el.clientWidth;
        setIsOverflowing(totalWidth > containerWidth);
      };

      checkOverflow();
      window.addEventListener("resize", checkOverflow);

      return () => {
        swiper.off("slideChange", () => handleSlideChange(swiper));
        window.removeEventListener("resize", checkOverflow);
      };
    }
  }, [swiperRef, totalSlides]);

  // 👇 if no overflow, hide navigation
  if (!isOverflowing) return null;

  return (
    <div className={`navigation-slider-arrows ${className} ${variant}`}>
      <span className="slashes-wrapper">
        <span className={`slider-slash ${activeSlash >= 1 ? "active" : ""}`}></span>
        <span className={`slider-slash ${activeSlash >= 2 ? "active" : ""}`}></span>
        <span className={`slider-slash ${activeSlash >= 3 ? "active" : ""}`}></span>
      </span>

      {/* Left Button */}
      <button
        className={`slider-btn rotate-left ${disableOnEdges && isBeginning ? "disabled" : ""}`}
        onClick={handlePrev}
      >
        <SvgRenderer url={sliderArrow.src} className="btn-svg-box" />
      </button>

      {/* Counter */}
      <div className="slider-counter">
        <span className="current-slide body4">
          {String(currentSlide).padStart(2, "0")}
        </span>
        -
        <span className="total-slides body4">
          {String(totalSlides).padStart(2, "0")}
        </span>
      </div>

      {/* Right Button */}
      <button
        className={`slider-btn rotate-right ${disableOnEdges && isEnd ? "disabled" : ""}`}
        onClick={handleNext}
      >
        <SvgRenderer url={sliderArrow.src} className="btn-svg-box" />
      </button>
    </div>
  );
};

export default SliderNavigation;
