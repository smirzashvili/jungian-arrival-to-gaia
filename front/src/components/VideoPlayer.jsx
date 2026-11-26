import React, { useEffect, useRef, useState } from "react";

import PlayIcon from "../assets/playIcon.png";
import PauseIcon from "../assets/pauseIcon.png";
import ReplayIcon from "../assets/replayIcon.png";
import AudioIcon from "../assets/audioIcon.png";
import AudioMutedIcon from "../assets/audioMutedIcon.png";
import { useAudio } from "../context/AudioContext";
import { useSocket } from "../context/SocketContext";

export default function VideoPlayer({
    src,
    onEnd,
    isAlwaysMuted = false,
    showPause = true,
    showReplay = true,
    syncId,
    onLoadedMetadata
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);

    const { isMuted } = useAudio();
    const { socket } = useSocket();

    const videoRef = useRef(null);
    const hideControlsTimeout = useRef(null);
    const applyingRemoteAction = useRef(false);

    const emitVideoControl = (action) => {
        if (!socket || !syncId || applyingRemoteAction.current) return;


        socket.emit('video:control', {
            videoId: syncId,
            action,
            currentTime: videoRef.current?.currentTime ?? 0,
        });
    };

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
        if (videoRef.current) {
            videoRef.current.muted = isAlwaysMuted ? true : isMuted;
        }
    }, [isMuted, isAlwaysMuted]);

    useEffect(() => {
        if (!src || !videoRef.current) return;

        setIsPlaying(false);
        setIsFinished(false);
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);

        videoRef.current.load();
    }, [src]);

    // Listen for playback actions from the other device.
    useEffect(() => {
        if (!socket || !syncId) return;
        const handleRemoteControl = async ({
            videoId,
            action,
            currentTime,
        }) => {
            if (videoId !== syncId || !videoRef.current) return;

            const video = videoRef.current;

            applyingRemoteAction.current = true;

            try {
                if (action === 'replay') {
                    video.currentTime = 0;
                    await video.play();
                    setIsFinished(false);
                    setIsPlaying(true);
                }

                if (action === 'play') {
                    video.currentTime = currentTime;
                    await video.play();
                    setIsFinished(false);
                    setIsPlaying(true);
                }

                if (action === 'pause') {
                    video.currentTime = currentTime;
                    video.pause();
                    setIsPlaying(false);
                    setControlsVisible(true);
                }

                if (action === 'seek') {
                    video.currentTime = currentTime;
                }
            } catch (error) {
                console.error('Remote video control failed:', error);
            } finally {
                applyingRemoteAction.current = false;
            }
        };

        socket.on('video:control', handleRemoteControl);

        return () => {
            socket.off('video:control', handleRemoteControl);
        };
    }, [socket, syncId]);

    useEffect(() => {
        return () => {
            clearTimeout(hideControlsTimeout.current);
        };
    }, []);

    const handleLoadedData = async () => {
        try {
            videoRef.current.muted = isAlwaysMuted ? true : isMuted;

            await videoRef.current.play();

            setIsPlaying(true);
            setIsFinished(false);

            // if (!applyingRemoteAction.current) {
            //     emitVideoControl('play');
            // }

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
            videoRef.current.muted = isAlwaysMuted ? true : isMuted;

            await videoRef.current.play();

            setIsPlaying(true);
            setIsFinished(false);

            showControls();
            emitVideoControl('play');
        } catch (err) {
            console.log("play error:", err);
        }
    };

    const handlePause = () => {
        videoRef.current.pause();

        setIsPlaying(false);
        setControlsVisible(true);

        clearTimeout(hideControlsTimeout.current);
        emitVideoControl('pause');
    };

    const handleReplay = async () => {
        try {
            videoRef.current.currentTime = 0;
            videoRef.current.muted = isMuted;

            await videoRef.current.play();

            setIsFinished(false);
            setIsPlaying(true);

            showControls();
            emitVideoControl('replay');
        } catch (err) {
            console.log("play error:", err);
        }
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
                muted={isAlwaysMuted ? true : isMuted}
                onLoadedData={handleLoadedData}
                onEnded={handleEnded}
                onLoadedMetadata={onLoadedMetadata}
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
        </div>
    );
}
