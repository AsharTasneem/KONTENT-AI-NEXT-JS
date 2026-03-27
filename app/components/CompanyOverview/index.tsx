'use client'
import { PortableText } from "@/app/lib/portableText";
import LineUpAnim from "../LineUpAnim";
import FadeAnim from "../FadeAnim";
import ButtonWithText from "../ButtonWithText";
import slashLines from "../../../public/svg/slash-lines.svg";
import SvgRenderer from "../SvgImage";
import ArrowRight from "../../../public/svg/arrow.svg";
import { useLenis } from "../LenisProvider";
import { useParams } from "next/navigation";
import { useRef, useState, useMemo } from "react"; // Add useMemo
import { extractMuxPlaybackId, trackVideoEvent, trackVideoEventByPercentage, trackVideoOpenEvent } from "@/app/utils/Helpers";
import Modal from "react-modal";
import ReactPlayer from "react-player";
import CloseIcon from "../../../public/svg/close.svg";
import { useMuxMonitor } from "@/app/utils/useMuxMonitor";

export default function CompanyOverview({ data }: any) {
  const lenis = useLenis();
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
  const playerRef = useRef<any>(null);

  const videoUrl: string = data?.cta?.video || "";
  const isMuxUrl =
    typeof videoUrl === "string" &&
    (() => {
      try {
        const host = new URL(videoUrl).hostname;
        return host.endsWith("mux.com");
      } catch {
        return videoUrl.includes("mux.com");
      }
    })();

  const playbackId = isMuxUrl ? extractMuxPlaybackId(videoUrl) : undefined;

  // 🔥 CRITICAL: Memoize metadata to prevent re-initialization
  const muxMetadata = useMemo(() => {
    if (!isMuxUrl || !playbackId) return undefined;
    
    return {
      video_id: playbackId,
      video_title: data?.title,
      video_stream_type: "on-demand",
    };
  }, [isMuxUrl, playbackId, data?.title]); // Only recreate when these values change

  // 🔥 CRITICAL: Memoize sourceKey to keep it stable
  const muxSourceKey = useMemo(() => {
    return isMuxUrl ? videoUrl : undefined;
  }, [isMuxUrl, videoUrl]);

  // 🔗 Track with Mux Data
  useMuxMonitor({
    playerRef,
    envKey: process.env.NEXT_PUBLIC_MUX_DATA_ENV_KEY!,
    enabled: modalIsOpen && isMuxUrl,
    sourceKey: muxSourceKey,
    metadata: muxMetadata,
    debug: false, // Enable to see Mux events in console during testing
  });

  const openModal = () => {
    setModalIsOpen(true);
    setIsPlaying(true);
    
    const currentScrollY = window.scrollY;
    setScrollY(currentScrollY);

    document.body.style.position = 'fixed';
    document.body.style.top = `-${currentScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    lenis?.stop();
    trackVideoOpenEvent('eventTracker', 'play', data.title, 'video', data.cta.video, locale);
    
    setMilestones({
      25: false,
      50: false,
      75: false,
      100: false,
    });
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setIsPlaying(false);
    
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    window.scrollTo(0, scrollY);
    lenis?.start();
    trackVideoEvent('eventTracker', 'pause', videoDuration, 'video', data.title, data.cta.video, currentTime.toString(), locale);
  };

  const handlePause = () => {
    const _videoDuration = Math.round(videoDuration);
    const _currentTime = Math.round(currentTime);
    if (_videoDuration != _currentTime) {
      trackVideoEvent('eventTracker', 'pause', videoDuration, 'video', data.title, data.cta.video, currentTime.toString(), locale);
    }
  };

  const handlePlay = () => {
    if (currentTime <= 1) {
      setMilestones({
        25: false,
        50: false,
        75: false,
        100: false,
      });
    }

    if (currentTime > 1) {
      trackVideoEvent('eventTracker', 'play', videoDuration, 'video', data.title, data.cta.video, currentTime.toString(), locale);
    }
  };

  const handleEnded = () => {
    trackVideoEventByPercentage('eventTracker', 'completed', '100%', 'video', videoDuration, data.title, data.cta.video, currentTime.toString(), locale);
  };

  const handleProgress = (progress: { playedSeconds: number }) => {
    if (progress.playedSeconds < currentTime - 1) {
      setMilestones({
        25: false,
        50: false,
        75: false,
        100: false,
      });
    }

    setCurrentTime(progress.playedSeconds);

    const percentWatched = Math.round(
      (progress.playedSeconds / videoDuration) * 100
    );

    if (percentWatched == 0 && progress.playedSeconds < 1) {
      trackVideoEventByPercentage('eventTracker', 'progress', '0%', 'video', videoDuration, data.title, data.cta.video, '0', locale);
    }

    if (percentWatched >= 25 && !milestones[25]) {
      trackVideoEventByPercentage('eventTracker', 'progress', '25%', 'video', videoDuration, data.title, data.cta.video, progress.playedSeconds.toString(), locale);
      setMilestones((prev) => ({ ...prev, 25: true }));
    }

    if (percentWatched >= 50 && !milestones[50]) {
      trackVideoEventByPercentage('eventTracker', 'progress', '50%', 'video', videoDuration, data.title, data.cta.video, progress.playedSeconds.toString(), locale);
      setMilestones((prev) => ({ ...prev, 50: true }));
    }

    if (percentWatched >= 75 && !milestones[75]) {
      trackVideoEventByPercentage('eventTracker', 'progress', '75%', 'video', videoDuration, data.title, data.cta.video, progress.playedSeconds.toString(), locale);
      setMilestones((prev) => ({ ...prev, 75: true }));
    }

    if (percentWatched >= 100 && !milestones[100]) {
      trackVideoEventByPercentage('eventTracker', 'progress', '100%', 'video', videoDuration, data.title, data.cta.video, videoDuration.toString(), locale);
      setMilestones((prev) => ({ ...prev, 100: true }));
    }
  };

  return (
    <>
      <section className="company-overview" id={data?._type}>
        <div className="container">
          <div className="contentWrapper">
            <div className="titleWrap">
              {data?.heading && (
                <LineUpAnim >
                  <h3 className="heading3 subtitle">{data?.heading}</h3>
                </LineUpAnim>
              )}
            </div>
            {data?.description && (
              <div className="descriptionWrap">
                <span className="body2 description">
                  <LineUpAnim >
                    {typeof data?.description === 'string' ? <span dangerouslySetInnerHTML={{ __html: data?.description }} /> : <PortableText value={data?.description} />}
                  </LineUpAnim>
                </span>
              </div>
            )}
          </div>

          <div className="bottomWarpper">
            <div className="bottomcontent">
              {data?.title && (
                <div className="heaingWrap">
                  <LineUpAnim >
                    <h1 className="display-1 heading">{data?.title}</h1>
                  </LineUpAnim>
                </div>
              )}
              {data?.description && (
                <div className="mobDescriptionWrap">
                  <span className="body2 description">
                    <LineUpAnim >
                      {typeof data?.description === 'string' ? <span dangerouslySetInnerHTML={{ __html: data?.description }} /> : <PortableText value={data?.description} />}
                    </LineUpAnim>
                  </span>
                </div>
              )}
            </div>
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
            key={data?.cta?.video}
            ref={playerRef}
            controls
            width="100%"
            height="100%"
            playing={isPlaying}
            className={"video-subs"}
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
        {data?.closeButtonText && 
        <div className="MobBtn-subs-cross" onClick={closeModal}>
          <ButtonWithText
            title={data?.closeButtonText}
            className="filled body1"
            iconPosition="after"
            icon={<SvgRenderer url={CloseIcon.src} />}
            onClick={openModal}
          />
        </div>}
      </Modal>
    </>
  );
}
