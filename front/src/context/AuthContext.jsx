
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children, platformToken = null }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const authenticate = async () => {
            setLoading(true);

            try {
                // Temporary local authentication
                if (import.meta.env.DEV && !platformToken) {
                    const role = import.meta.env.VITE_DEV_ROLE || 'ADMIN';

                    if (role === 'ADMIN') {
                        setUser({
                            userId: 'local-admin-001',
                            role: 'ADMIN',
                            token: 'local-admin-token-123',
                        });
                    } else if (role === 'COACH') {
                        setUser({
                            userId: 'local-coach-001',
                            role: 'COACH',
                            token: 'local-coach-token-123',
                        });
                    } else {
                        setUser({
                            userId: 'local-client-001',
                            role: 'CLIENT',
                            token: 'local-client-token-123',
                        });
                    }

                    return;
                }

                if (!platformToken) {
                    setUser(null);
                    return;
                }

                // TODO: Verify platformToken through the main platform API.
                // Set user from the verified response.
                setUser(null);

            } catch (error) {
                console.error('Authentication failed:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        authenticate();
    }, [platformToken]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading }}>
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
