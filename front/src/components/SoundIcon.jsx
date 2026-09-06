import React from "react";
import AudioIcon from "../assets/audioIcon.png";
import AudioMutedIcon from "../assets/audioMutedIcon.png";
import { useAudio } from "../context/AudioContext";

export default function SoundIcon() {
    const { isMuted, toggleMute } = useAudio();

    return (
        <img
            className="soundIcon"
            src={isMuted ? AudioMutedIcon : AudioIcon}
            alt={isMuted ? "unmute" : "mute"}
            onClick={toggleMute}
        />
    );
}