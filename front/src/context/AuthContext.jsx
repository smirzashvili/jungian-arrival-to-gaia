import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';
import * as api from '../api/api';

const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = 'heroinequest-auth-token';

// The website redirects here with the signed token in the URL fragment:
//   https://heroinequestapp.jungiancoachingschool.com/#sso=<token>
// The fragment is never sent to servers or leaked through the Referer header.
const takeSsoTokenFromUrl = () => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const searchParams = new URLSearchParams(window.location.search);
    const token = hashParams.get('sso') || searchParams.get('sso');

    if (token) {
        hashParams.delete('sso');
        searchParams.delete('sso');

        const search = searchParams.toString();
        const hash = hashParams.toString();

        window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${search ? `?${search}` : ''}${hash ? `#${hash}` : ''}`
        );
    }

    return token;
};

const getDevUser = () => {
    const role = import.meta.env.VITE_DEV_ROLE;

    if (role === 'ADMIN') {
        return { userId: 'local-admin-001', role: 'ADMIN', name: 'Local Admin', token: 'local-admin-token-123' };
    }

    if (role === 'COACH') {
        return { userId: 'local-coach-001', role: 'COACH', name: 'Local Coach', token: 'local-coach-token-123' };
    }

    return null;
};

export const AuthProvider = ({ children }) => {
    const [user, setUserState] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // user = { userId, role, name, email, token }
    const setUser = useCallback((nextUser) => {
        setUserState(nextUser);
        api.setPlatformAccessToken(nextUser?.token || null);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setUser(null);
    }, [setUser]);

    useEffect(() => {
        const authenticate = async () => {
            setLoading(true);
            setError(null);

            try {
                // 1. Coming from jungiancoachingschool.com with a fresh login token
                const ssoToken = takeSsoTokenFromUrl();

                if (ssoToken) {
                    const { token, user: platformUser } = await api.exchangeSsoToken(ssoToken);

                    localStorage.setItem(TOKEN_STORAGE_KEY, token);
                    setUser({ ...platformUser, token });
                    return;
                }

                // 2. Returning visit: reuse the saved session if it is still valid
                const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

                if (savedToken) {
                    try {
                        const platformUser = await api.getMe(savedToken);
                        setUser({ ...platformUser, token: savedToken });
                        return;
                    } catch {
                        localStorage.removeItem(TOKEN_STORAGE_KEY);
                    }
                }

                // 3. Local development only: VITE_DEV_ROLE=ADMIN | COACH
                if (import.meta.env.DEV) {
                    const devUser = getDevUser();

                    if (devUser) {
                        setUser(devUser);
                        return;
                    }
                }

                setUser(null);
            } catch (err) {
                console.error('Authentication failed:', err);
                setError(err.message);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        authenticate();
    }, [setUser]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, error, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
};
