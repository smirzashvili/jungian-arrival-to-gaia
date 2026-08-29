import React, { useEffect, useRef, useState } from "react";
import PlayIcon from "../assets/playIcon.png";

export default function VideoPlayer({ src, onEnd, isMuted }) {
    const [hasPlayButtonClicked, setHasPlayButtonClicked] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
      if (!src || !videoRef.current) return;

      setHasPlayButtonClicked(false);

      videoRef.current.load();
    }, [src]);

    const handleLoadedData = async () => {
      try {
          await videoRef.current.play();
          setHasPlayButtonClicked(true);
      } catch (err) {
          console.log("play error:", err);
      }
    };

    const handlePlayButtonClick = async () => {
      try {
          await videoRef.current.play();
          setHasPlayButtonClicked(true);
      } catch (err) {
          console.log("play error:", err);
      }
    };

    return (
        <div className="videoPlayer">
            <video
                ref={videoRef}
                playsInline
                preload="auto"
                muted={isMuted}
                onLoadedData={handleLoadedData}
                onEnded={onEnd}
            >
                <source src={src} type="video/mp4" />
            </video>

            {!hasPlayButtonClicked && (
                <img
                    className="playIcon"
                    src={PlayIcon}
                    alt="play"
                    onClick={handlePlayButtonClick}
                />
            )}
        </div>
    );
}