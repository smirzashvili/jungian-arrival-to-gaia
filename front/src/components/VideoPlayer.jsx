import React, { useEffect, useRef, useState } from "react";

import PlayIcon from "../assets/playIcon.png";
import PauseIcon from "../assets/pauseIcon.png";
import ReplayIcon from "../assets/replayIcon.png";
import AudioIcon from "../assets/audioIcon.png";
import AudioMutedIcon from "../assets/audioMutedIcon.png";

export default function VideoPlayer({
    src,
    onEnd,
    isMuted = false,
    showPause = true,
    showReplay = true,
    showMute = true
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [muted, setMuted] = useState(isMuted);

    const videoRef = useRef(null);
    const hideControlsTimeout = useRef(null);

    const showControls = () => {
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);

        if (isPlaying) {
            hideControlsTimeout.current = setTimeout(() => {
                setControlsVisible(false);
            }, 1200);
        }
    };

    useEffect(() => {
        setMuted(isMuted);
    }, [isMuted]);

    useEffect(() => {
        if (!src || !videoRef.current) return;

        setIsPlaying(false);
        setIsFinished(false);
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);

        videoRef.current.load();
    }, [src]);

    useEffect(() => {
        return () => {
            clearTimeout(hideControlsTimeout.current);
        };
    }, []);

    const handleLoadedData = async () => {
        try {
            videoRef.current.muted = muted;

            await videoRef.current.play();

            setIsPlaying(true);
            setIsFinished(false);

            clearTimeout(hideControlsTimeout.current);

            hideControlsTimeout.current = setTimeout(() => {
                setControlsVisible(false);
            }, 1200);
        } catch (err) {
            console.log("play error:", err);
        }
    };

    const handlePlay = async () => {
        try {
            videoRef.current.muted = muted;

            await videoRef.current.play();

            setIsPlaying(true);
            setIsFinished(false);

            showControls();
        } catch (err) {
            console.log("play error:", err);
        }
    };

    const handlePause = () => {
        videoRef.current.pause();

        setIsPlaying(false);
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);
    };

    const handleReplay = async () => {
        try {
            videoRef.current.currentTime = 0;
            videoRef.current.muted = muted;

            await videoRef.current.play();

            setIsFinished(false);
            setIsPlaying(true);

            showControls();
        } catch (err) {
            console.log("play error:", err);
        }
    };

    const handleToggleAudio = () => {
        if (!videoRef.current) return;

        const newMutedState = !muted;

        videoRef.current.muted = newMutedState;
        setMuted(newMutedState);

        showControls();
    };

    const handleEnded = () => {
        setIsPlaying(false);
        setIsFinished(true);
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);

        if (onEnd) {
            onEnd();
        }
    };

    return (
        <div
            className="videoPlayer"
            onMouseEnter={showControls}
            onMouseMove={showControls}
        >
            <video
                ref={videoRef}
                playsInline
                preload="auto"
                muted={muted}
                onLoadedData={handleLoadedData}
                onEnded={handleEnded}
            >
                <source src={src} type="video/mp4" />
            </video>

            {/* PLAY */}
            {!isPlaying && !isFinished && (
                <img
                    className="playIcon"
                    src={PlayIcon}
                    alt="play"
                    onClick={handlePlay}
                />
            )}

            {/* PAUSE */}
            {isPlaying && showPause && (
                <img
                    className={`playIcon pauseIcon ${
                        controlsVisible ? "visible" : "hidden"
                    }`}
                    src={PauseIcon}
                    alt="pause"
                    onClick={handlePause}
                />
            )}

            {/* REPLAY */}
            {isFinished && showReplay && (
                <img
                    className="playIcon"
                    src={ReplayIcon}
                    alt="replay"
                    onClick={handleReplay}
                />
            )}

            {/* AUDIO */}
            {showMute && (
                <img
                    className={`audioIcon`}
                    src={muted ? AudioMutedIcon : AudioIcon}
                    alt={muted ? "unmute" : "mute"}
                    onClick={handleToggleAudio}
                />
            )}
        </div>
    );
}
