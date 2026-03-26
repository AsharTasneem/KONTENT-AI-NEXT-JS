declare module 'mux-embed' {
  // Allow default export (the mux object)
  const mux: any;
  export default mux;

  // Define MonitorOptions type so TS stops complaining
  export interface MonitorOptions {
    debug?: boolean;
    respectDoNotTrack?: boolean;
    disableCookies?: boolean;
    hlsjs?: any;
    Hls?: any;
    data: {
      env_key: string;
      player_name?: string;
      player_init_time?: number;
      video_id?: string;
      video_title?: string;
      video_stream_type?: string;
      [key: string]: any;
    };
  }
}
