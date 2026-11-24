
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

export const SocketProvider = ({ children, sessionToken }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        if (!sessionToken) return;

        const newSocket = io('http://192.168.0.100:3001', {
        // const newSocket = io('http://localhost:3001', {
            auth: {
                sessionToken,
            },
            autoConnect: true,
            withCredentials: true,
        });
        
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
            console.error('Socket connection error:', error.message);
        });

        return () => {
            newSocket.disconnect();
            setSocket(null);
            setConnected(false);
        };
    }, [sessionToken]);

    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    );
};
