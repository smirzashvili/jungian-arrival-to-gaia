import React, { useEffect, useRef, useState } from "react";
import PlayIcon from "../assets/playIcon.png";
import KaliVideo from "../assets/Kali.mp4";

export default function VideoPlayer({src, onEnd}) {
  const [hasPlayButtonClicked, setHasPlayButtonClicked] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;

    const handleLoadedData = async () => {
      await video.play();
      setHasPlayButtonClicked(true);

      // setTimeout(() => {
      //   video.pause();
      //   video.currentTime = 0;
      // }, 50);
    };

    video.addEventListener("loadeddata", handleLoadedData);

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
    };
  }, []);

  const handlePlayButtonClick = () => {
    setHasPlayButtonClicked(true);
    videoRef.current.play();
  }

  return (
    <div className="videoPlayer">
      <video
        ref={videoRef}
        playsInline
        muted
        preload="auto"
        onEnded={onEnd}
      >
        <source
          src={src}
          type="video/mp4"
        />
      </video>

      {!hasPlayButtonClicked && <img
        className="playIcon"
        src={PlayIcon}
        alt="play"
        onClick={handlePlayButtonClick}
      />}
    </div>
  );
}