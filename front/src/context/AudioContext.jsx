import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { useAuth } from "./AuthContext";

const AudioContext = createContext();

const STORAGE_KEY = "arrival-to-gaia-audio-muted";

export function AudioProvider({ children }) {
    const { user, loading } = useAuth();
    const isClient = user?.role === "CLIENT";

    const [isMuted, setIsMuted] = useState(() => {
        const savedValue = localStorage.getItem(STORAGE_KEY);

        return savedValue !== null
            ? JSON.parse(savedValue)
            : false;
    });

    useEffect(() => {
        if (loading) return;

        // Set clients to muted when their session is identified.
        if (isClient) {
            setIsMuted(true);
            return;
        }

        // Save platform users' preference.
        localStorage.setItem(STORAGE_KEY, JSON.stringify(isMuted));
    }, [isClient, loading]);

    useEffect(() => {
        if (loading || isClient) return;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(isMuted));
    }, [isMuted, isClient, loading]);

    const toggleMute = () => {
        if (loading) return;

        setIsMuted(prev => !prev);
    };

    return (
        <AudioContext.Provider
            value={{
                isMuted,
                setIsMuted,
                toggleMute,
            }}
        >
            {children}
        </AudioContext.Provider>
    );
}

export function useAudio() {
    return useContext(AudioContext);
}