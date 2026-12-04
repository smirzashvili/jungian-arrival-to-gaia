
import {
    createContext,
    useContext,
    useState,
    useEffect,
} from 'react';

import { io } from 'socket.io-client';

const SocketContext = createContext({
    socket: null,
    connected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({
    children,
    sessionToken,
    platformToken,
}) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        // Connect only if one authentication method is available
        if (!sessionToken && !platformToken) return;

        const auth = sessionToken
            ? { sessionToken }
            : { platformToken };

        const newSocket = io(
            import.meta.env.VITE_API_URL || window.location.origin,
            {
                auth,
                autoConnect: true,
                withCredentials: true,                                                   
            }
        );

        setSocket(newSocket);

        newSocket.on('connect', () => {
            setConnected(true);
            console.log('Socket connected:', newSocket.id);
        });                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

        newSocket.on('disconnect', () => {
            setConnected(false);
            console.log('Socket disconnected');
        });

        newSocket.on('connect_error', (error) => {
            setConnected(false);
            console.error('Socket connection error:', error.message);
        });

        return () => {
            newSocket.disconnect();
            setSocket(null);
            setConnected(false);
        };
    }, [sessionToken, platformToken]);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
};
