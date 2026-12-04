import React, { createContext, useContext, useEffect, useState } from "react";

const AudioContext = createContext();

const STORAGE_KEY = "arrival-to-gaia-audio-muted";

export function AudioProvider({ children }) {
    const [isMuted, setIsMuted] = useState(() => {
        const savedValue = localStorage.getItem(STORAGE_KEY);
        return savedValue !== null ? JSON.parse(savedValue) : false;
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(isMuted));
    }, [isMuted]);

    const toggleMute = () => {
        setIsMuted(prev => !prev);
    };

    return (
        <AudioContext.Provider value={{ isMuted, setIsMuted, toggleMute }}>
            {children}
        </AudioContext.Provider>
    );
}

export function useAudio() {
    return useContext(AudioContext);
}