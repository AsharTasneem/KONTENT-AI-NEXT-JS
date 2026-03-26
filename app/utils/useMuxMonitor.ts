// useMuxMonitor.ts
import { useEffect, useRef } from "react";
import mux, { type MonitorOptions } from "mux-embed";
import type ReactPlayer from "react-player";

type Args = {
  playerRef: React.RefObject<ReactPlayer> | any;
  envKey: string;
  metadata?: Partial<MonitorOptions["data"]>;
  debug?: boolean;
  respectDNT?: boolean;
  disableCookies?: boolean;
  sourceKey?: string;
  enabled?: boolean;
};

export function useMuxMonitor({
  playerRef,
  envKey,
  metadata,
  debug = false,
  respectDNT = false,
  disableCookies = false,
  sourceKey,
  enabled = true,
}: Args) {
  const initTsRef = useRef<number>(mux.utils.now());
  const startedRef = useRef(false);
  const currentVideoIdRef = useRef<string | undefined>(null);

  const videoId = metadata?.video_id;

  // Start monitoring
  useEffect(() => {
    if (!enabled || !envKey || !sourceKey || !videoId) return;

    let cancelled = false;
    let tries = 0;

    const start = () => {
      if (cancelled || startedRef.current) return;

      const rp = playerRef.current as any;
      const videoEl: HTMLVideoElement | undefined = rp?.getInternalPlayer?.("player");

      if (!videoEl) {
        if (tries++ < 10) setTimeout(start, 50);
        return;
      }

      const hls = rp?.getInternalPlayer?.("hls");

      mux.monitor(videoEl, {
        debug,
        respectDoNotTrack: respectDNT,
        disableCookies,
        ...(hls && { hlsjs: hls, Hls: (window as any)?.Hls }),
        data: {
          env_key: envKey,
          player_name: "ReactPlayer",
          player_init_time: initTsRef.current,
          ...metadata,
        },
      });

      startedRef.current = true;
      currentVideoIdRef.current = videoId;
    };

    start();

    return () => {
      cancelled = true;
      try {
        const rp = playerRef.current as any;
        const videoEl: HTMLVideoElement | undefined = rp?.getInternalPlayer?.("player");
        (videoEl as any)?.mux?.destroy?.();
      } catch {}
      startedRef.current = false;
      currentVideoIdRef.current = undefined;
    };
  }, [enabled, envKey, sourceKey, videoId, debug, respectDNT, disableCookies]);

  // Emit videochange when video_id changes
  useEffect(() => {
    if (!enabled || !sourceKey || !videoId || !startedRef.current) return;
    if (currentVideoIdRef.current === videoId) return;

    const rp = playerRef.current as any;
    const videoEl: HTMLVideoElement | undefined = rp?.getInternalPlayer?.("player");

    if (videoEl && (videoEl as any)?.mux) {
      mux.emit(videoEl, "videochange", { ...metadata });
      currentVideoIdRef.current = videoId;
    }
  }, [enabled, sourceKey, videoId, playerRef]);

  // Cleanup when conditions change
  useEffect(() => {
    if (!startedRef.current) return;

    if (!sourceKey || !videoId || !enabled) {
      try {
        const rp = playerRef.current as any;
        const videoEl: HTMLVideoElement | undefined = rp?.getInternalPlayer?.("player");
        (videoEl as any)?.mux?.destroy?.();
      } catch {}
      startedRef.current = false;
      currentVideoIdRef.current = undefined;
    }
  }, [sourceKey, videoId, enabled, playerRef]);
}