"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ResponsiveImage from "@/components/ResponsiveImage";
import dynamic from "next/dynamic";
import LineUpAnim from "../LineUpAnim";

gsap.registerPlugin(ScrollTrigger);

// ✅ load player only on the client
const ReactPlayer = dynamic(() => import("react-player/lazy"), {
  ssr: false,
  loading: () => null,
});

type BannerProps = {
  data: {
    _type: string;
    desktopSrc: string;
    tabletSrc?: string;
    mobileSrc?: string;
    alt: string;
    title?: any;
    subtitle?: string;
    video?: string;
  };
};

const Banner = ({ data }: BannerProps) => {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const videoWrapperRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ensure client-only render path on first paint
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!heroRef.current || !videoWrapperRef.current) return;

    gsap.to(videoWrapperRef.current, {
      yPercent: 20,
      ease: "none",
      scrollTrigger: {
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    ScrollTrigger.create({
      trigger: heroRef.current,
      start: "40% top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        gsap.set(heroRef.current, { opacity: 1 - self.progress });
      },
    });

    if (titleRef.current) {
      gsap.to(titleRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "60% top",
          scrub: true,
        },
      });
    }

    if (subtitleRef.current) {
      gsap.to(subtitleRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "70% top",
          scrub: true,
        },
      });
    }
  }, []);

  return (
    <section ref={heroRef} className="hero" id={data?._type}>
      {/* Poster stays visible until player fires onReady */}
      {!isReady && (
        <div className="heroBg">
          <ResponsiveImage
            desktopSrc={data.desktopSrc}
            tabletSrc={data.tabletSrc}
            mobileSrc={data.mobileSrc}
            alt={data.alt}
            imageProps={{ priority: true }}
          />
        </div>
      )}

      {/* Render player only after mount to avoid SSR/CSR mismatch */}
      {mounted && data?.video && (
        <div ref={videoWrapperRef} className="video-wrapper" suppressHydrationWarning>
          <ReactPlayer
            key={data.video}              // reset on URL change
            url={data.video}
            className="video-subs"
            playing
            loop
            muted
            controls={false}
            playsinline
            width="100%"
            height="100%"
            onReady={() => setIsReady(true)}
          />
        </div>
      )}

      {data?.title && (
        <div className="hero-Heading" ref={titleRef}>
          <LineUpAnim animationDelay={0.4}>
            <h1 className="display-1">{data.title}</h1>
          </LineUpAnim>
        </div>
      )}

      {data?.subtitle && (
        <div className="hero-subtitle" ref={subtitleRef}>
          <LineUpAnim animationDelay={0.4} startPosition="top 90%">
            <p className="body2">{data.subtitle}</p>
          </LineUpAnim>
        </div>
      )}

      <div className="overlay" />
    </section>
  );
};

export default Banner;
