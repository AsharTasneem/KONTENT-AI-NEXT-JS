"use client";

import React, { useRef, useState } from "react";
import ReactPlayer from "react-player";
import Modal from "react-modal";
import Image from "next/image";
import ButtonWithText from "../ButtonWithText";
import { useParams } from "next/navigation";
import {
  trackVideoEvent,
  trackVideoEventByPercentage,
  trackVideoOpenEvent,
} from "@/app/utils/Helpers";
import FadeAnim from "../FadeAnim";
import UseMediaQuery from "../UseMediaQuery";
import ArrowRight from "../../../public/svg/arrow.svg";
import slashLines from "../../../public/svg/slash-lines.svg";
import SvgRenderer from "../SvgImage";
import CloseIcon from "../../../public/svg/close.svg";
import { useLenis } from "../LenisProvider";
import type ReactPlayerType from "react-player";
import { useMuxMonitor } from "@/app/utils/useMuxMonitor";

interface ICta {
  title: string;
  href: string;
  video: string;
}
interface IpoTimelineProps {
  data: {
    title: string;
    backgroundImage: string;
    backgroundImageLqip: string;
    mobileBackgroundImage: string;
    cta: ICta;
    _type: string;
    closeButtonText?: string;
  };
}

const Subscribe = ({ data }: IpoTimelineProps) => {
  const lenis = useLenis();
  const isSmallScreen = UseMediaQuery("(max-width: 600px)"); // currently not used, keep if needed later
  const params = useParams();
  const locale: string = params.locale == "ar" ? "ar" : "en";

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [milestones, setMilestones] = useState<{ [key: number]: boolean }>({
    25: false,
    50: false,
    75: false,
    100: false,
  });

  const [scrollY, setScrollY] = useState(0);
  const playerRef = useRef<ReactPlayerType>(null);

  const videoUrl = data?.cta?.video || "";
  const isMuxUrl = typeof videoUrl === "string" && videoUrl.includes("mux.com");

  // Track with Mux Data only for mux.com URLs
  useMuxMonitor({
    playerRef,
    envKey: process.env.NEXT_PUBLIC_MUX_DATA_ENV_KEY!, // ensure set
    enabled: modalIsOpen && isMuxUrl,                  // <-- condition here
    sourceKey: isMuxUrl ? videoUrl : undefined,        // only emit videochange for mux assets
    metadata: isMuxUrl
      ? {
          video_id: videoUrl,
          video_title: data?.title,
          video_stream_type: "on-demand", // or "live" if applicable
        }
      : undefined,
  });

  const openModal = () => {
    setModalIsOpen(true);
    setIsPlaying(true);

    const currentScrollY = window.scrollY;
    setScrollY(currentScrollY);

    // Lock scroll (iOS-safe)
    document.body.style.position = "fixed";
    document.body.style.top = `-${currentScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    lenis?.stop();

    trackVideoOpenEvent(
      "eventTracker",
      "play",
      data.title,
      "video",
      data.cta.video,
      locale
    );

    // Reset milestones on open
    setMilestones({ 25: false, 50: false, 75: false, 100: false });
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setIsPlaying(false);

    // Restore body styles
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";

    // Restore scroll position
    window.scrollTo(0, scrollY);
    lenis?.start();

    trackVideoEvent(
      "eventTracker",
      "pause",
      videoDuration,
      "video",
      data.title,
      data.cta.video,
      currentTime.toString(),
      locale
    );
  };

  const handlePause = () => {
    const _videoDuration = Math.round(videoDuration);
    const _currentTime = Math.round(currentTime);
    if (_videoDuration !== _currentTime) {
      trackVideoEvent(
        "eventTracker",
        "pause",
        videoDuration,
        "video",
        data.title,
        data.cta.video,
        currentTime.toString(),
        locale
      );
    }
  };

  const handlePlay = () => {
    if (currentTime <= 1) {
      // fresh session
      setMilestones({ 25: false, 50: false, 75: false, 100: false });
    } else {
      trackVideoEvent(
        "eventTracker",
        "play",
        videoDuration,
        "video",
        data.title,
        data.cta.video,
        currentTime.toString(),
        locale
      );
    }
  };

  const handleEnded = () => {
    if (!milestones[100]) {
      trackVideoEventByPercentage(
        "eventTracker",
        "completed",
        "100%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        currentTime.toString(),
        locale
      );
    }
  };

  const handleProgress = (progress: { playedSeconds: number }) => {
    // Detect seek backwards
    if (progress.playedSeconds < currentTime - 1) {
      setMilestones({ 25: false, 50: false, 75: false, 100: false });
    }

    setCurrentTime(progress.playedSeconds);

    const percentWatched = Math.round(
      (progress.playedSeconds / Math.max(videoDuration || 1, 1)) * 100
    );

    if (percentWatched === 0 && progress.playedSeconds < 1) {
      trackVideoEventByPercentage(
        "eventTracker",
        "progress",
        "0%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        "0",
        locale
      );
    }

    if (percentWatched >= 25 && !milestones[25]) {
      trackVideoEventByPercentage(
        "eventTracker",
        "progress",
        "25%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        progress.playedSeconds.toString(),
        locale
      );
      setMilestones((prev) => ({ ...prev, 25: true }));
    }

    if (percentWatched >= 50 && !milestones[50]) {
      trackVideoEventByPercentage(
        "eventTracker",
        "progress",
        "50%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        progress.playedSeconds.toString(),
        locale
      );
      setMilestones((prev) => ({ ...prev, 50: true }));
    }

    if (percentWatched >= 75 && !milestones[75]) {
      trackVideoEventByPercentage(
        "eventTracker",
        "progress",
        "75%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        progress.playedSeconds.toString(),
        locale
      );
      setMilestones((prev) => ({ ...prev, 75: true }));
    }

    if (percentWatched >= 100 && !milestones[100]) {
      trackVideoEventByPercentage(
        "eventTracker",
        "progress",
        "100%",
        "video",
        videoDuration,
        data.title,
        data.cta.video,
        videoDuration.toString(),
        locale
      );
      setMilestones((prev) => ({ ...prev, 100: true }));
    }
  };

  return (
    <>
      <section className="subscribe" id={data?._type}>
        <div className="subscribeImg">
          <Image
            src={data.backgroundImage}
            unoptimized
            placeholder={data?.backgroundImageLqip ? "blur" : "empty"}
            blurDataURL={data?.backgroundImageLqip}
            fill
            alt="creat-destination"
          />
        </div>
        <div className="container">
          <div className="contantWrap">
            {data.title && (
              <FadeAnim variant="fadeUp" className="anim-wh-auto-timeline">
                <div className="titleWrap">
                  <h2 className="display-2 title">{data.title}</h2>
                </div>
              </FadeAnim>
            )}
            {data?.cta?.title && data?.cta?.video && (
              <FadeAnim variant="fadeUp" className="anim-wh-auto">
                <div className="sc-wrapper">
                  <div className="slashLines">
                    <SvgRenderer url={slashLines.src} />
                  </div>
                  <ButtonWithText
                    title={data?.cta?.title || ""}
                    className="body3"
                    iconPosition="after"
                    icon={<SvgRenderer url={ArrowRight.src} />}
                    onClick={openModal}
                  />
                </div>
              </FadeAnim>
            )}
          </div>
        </div>
      </section>

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Video Modal"
        className="video-modal"
        overlayClassName="video-modal-overlay modal-overlay backdrop-modal-overlay"
      >
        <div className="btn-subs-cross" onClick={closeModal}>
          <a className="default">
            <SvgRenderer url={CloseIcon.src} className="btn-svg-box" />
          </a>
        </div>

        <div className="video-subs-wrapper">
          <ReactPlayer
            url={data?.cta?.video || ""}
            key={data?.cta?.video}         // ensure fresh hls.js per source
            ref={playerRef}
            controls
            width="100%"
            height="100%"
            playing={isPlaying}
            className="video-subs"
            onDuration={(duration) => setVideoDuration(duration)}
            onPlay={handlePlay}
            onPause={handlePause}
            onEnded={handleEnded}
            onProgress={handleProgress}
            playsinline        // 👈 Important
            config={{
              file: {
                attributes: {
                  playsInline: true,           // 👈 React camelCase
                  webkitPlaysinline: true,     // 👈 Safari-specific
                  controlsList: "nodownload",  // optional (hides download)
                  preload: "metadata",
                },
              },
            }}
          />
        </div>

        {data?.closeButtonText && (
          <div className="MobBtn-subs-cross" onClick={closeModal}>
            <ButtonWithText
              title={data?.closeButtonText}
              className="filled body1"
              iconPosition="after"
              icon={<SvgRenderer url={CloseIcon.src} />}
              onClick={openModal}
            />
          </div>
        )}
      </Modal>
    </>
  );
};

export default Subscribe;
