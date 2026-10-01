import { useEffect, useState } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
import * as api from '../api/api'

function SessionRoute({ children }) {
    const { sessionToken } = useParams();

    const [sessionValid, setSessionValid] = useState(null);

    // useEffect(() => {
    //     const validateSession = async () => {
    //         setSessionValid(null);

    //         const data = await api.validateSessionToken(sessionToken);

    //         console.log(data)
    //         setSessionValid(data.valid);
    //     };

    //     validateSession();
    // }, [sessionToken]);

    // if (sessionValid === null) {
    //     return (
    //         <div className="app">
    //             Loading...
    //         </div>
    //     );
    // }

    // if (sessionValid === false) {
    //     return <Navigate to="/error" replace />;
    // }

    return <Outlet />;
}

export default SessionRoute;