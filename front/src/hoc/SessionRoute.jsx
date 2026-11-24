
import { Navigate, Outlet, useParams } from "react-router-dom";
import {
    SessionProvider,
    useSession,
} from "../context/SessionContext";
import { SocketProvider } from "../context/SocketContext";

function SessionContent() {
    const { loading, sessionValid, error } = useSession();

    if (loading) {
        return <></>;
    }

    if (!sessionValid) {
        alert('error')
        // return <Navigate to="/error" replace />;
    }

    if (error) {
        return <div className="app">{error}</div>;
    }

    return <Outlet />;
}

function SessionRoute() {
    const { sessionToken } = useParams();

    return (
        <SessionProvider sessionToken={sessionToken}>
            <SocketProvider sessionToken={sessionToken}>
                <SessionContent />
            </SocketProvider>
        </SessionProvider>
    );
}

export default SessionRoute;
