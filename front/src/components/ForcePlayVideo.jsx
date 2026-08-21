import React, { useRef } from "react";
import YouTube from "react-youtube";

export default function ForcePlayVideo({ videoId }) {
  const playerRef = useRef(null);

  const opts = {
    width: "100%",
    height: "100%",
    playerVars: {
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      iv_load_policy: 3,
      rel: 0,
      autoplay: 1,
      mute: 1,
      loop: 1,
      playlist: videoId,
    },
  };

  // Programmatically force mute and play as soon as the player is ready
  const onReady = (event) => {
    playerRef.current = event.target;
    event.target.mute();
    event.target.playVideo();
  };

  return (
    <div
      style={{
        position: "relative",
        paddingTop: "56.25%",
        overflow: "hidden",
        pointerEvents: "none", // Blocks clicks on the video frame
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-10%",
          left: "-10%",
          width: "120%",
          height: "120%",
        }}
      >
        <YouTube
          videoId={videoId}
          opts={opts}
          onReady={onReady}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}