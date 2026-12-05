
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import * as api from '../api/api.js';

const SessionContext = createContext(null);

export const SessionProvider = ({ children, sessionToken }) => {
    const [sessionValid, setSessionValid] = useState(null);
    const [sessionState, setSessionState] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Validate client session
    const validateSession = useCallback(async () => {
        if (!sessionToken) {
            setSessionValid(false);
            return false;
        }

        try {
            const data = await api.validateSessionToken(sessionToken);

            setSessionValid(data.valid);

            return data.valid;
        } catch (err) {
            console.error('Session validation failed:', err);

            setSessionValid(false);
            setError(err.message || 'Failed to validate session');

            return false;
        }
    }, [sessionToken]);

    // Load journey state
    const getSession = useCallback(async () => {
        if (!sessionToken) return null;

        try {
            setError(null);

            const data = await api.getSessionState(sessionToken);

            setSessionState(data);

            return data;
        } catch (err) {
            setError(err.message || 'Failed to load session');
            throw err;
        }
    }, [sessionToken]);

    // Initialize session whenever token changes
    useEffect(() => {
        let isMounted = true;

        const initializeSession = async () => {
            setLoading(true);
            setSessionValid(null);
            setSessionState(null);
            setError(null);

            try {
                if (!sessionToken) {
                    setSessionValid(false);
                    return;
                }

                const validation = await api.validateSessionToken(sessionToken);

                if (!isMounted) return;

                setSessionValid(validation.valid);

                if (!validation.valid) return;

                const data = await api.getSessionState(sessionToken);

                if (isMounted) {
                    setSessionState(data);
                }
            } catch (err) {
                console.error('Session initialization failed:', err);

                if (isMounted) {
                    setSessionValid(false);
                    setError(err.message || 'Failed to initialize session');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        initializeSession();

        return () => {
            isMounted = false;
        };
    }, [sessionToken]);

    // A CLIENT is identified only after successful session validation
    const user = sessionValid
        ? {
            userId: sessionState?.clientId ?? null,
            role: 'CLIENT',
        }
        : null;

    const value = {
        user,
        sessionToken,
        sessionValid,
        sessionState,

        loading,
        saving,
        error,

        currentStage: sessionState?.currentStage ?? 1,
        currentStep: sessionState?.currentStep ?? 'COIN_SELECTION',
        completedStages: sessionState?.completedStages ?? [],
        stages: sessionState?.stages ?? [],
        generatedCoinSrc: sessionState?.generatedCoinSrc ?? null,

        validateSession,
        getSession,
    };

    return (
        <SessionContext.Provider value={value}>
            {children}
        </SessionContext.Provider>
    );
};

export const useSession = () => {
    const context = useContext(SessionContext);

    if (!context) {
        throw new Error('useSession must be used inside SessionProvider');
    }

    return context;
};
