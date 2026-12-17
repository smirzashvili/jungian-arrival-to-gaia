import axios from 'axios';

const baseUrl = '' // ""
// const baseUrl = 'http://192.168.0.100:3001'
// Coach/Admin session token (set by AuthContext after login).
let platformAccessToken = null;

export const setPlatformAccessToken = (token) => {
    platformAccessToken = token;
};

const authHeader = (accessToken = platformAccessToken) =>
    accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

// Exchange the short-lived token from jungiancoachingschool.com for an app session.
export const exchangeSsoToken = async (token) => {
    try {
        const response = await axios.post(`${baseUrl}/api/auth/sso`, { token });
        return response.data; // { token, user }
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Login failed');
    }
};

export const getMe = async (accessToken) => {
    const response = await axios.get(`${baseUrl}/api/auth/me`, {
        headers: authHeader(accessToken),
    });
    return response.data.user;
};


export const createJourney = async (data, accessToken) => {
    try {
        const response = await axios.post(
            `${baseUrl}/api/journeys`,
            data,
            {
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader(accessToken),
                },
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.err ||
            error.response?.data?.message ||
            'Something went wrong';

        console.error(error);
        throw new Error(message);
    }
};

export const getJourneys = async (accessToken) => {
    try {
        const response = await axios.get(
            `${baseUrl}/api/journeys`,
            {
                headers: authHeader(accessToken),
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ||
            error.response?.data?.err ||
            'Something went wrong';

        console.error(error);
        throw new Error(message);
    }
};

export const validateSessionToken = async (sessionToken) => {
    try {
        const response = await axios.get(
            `${baseUrl}/api/sessions/${sessionToken}/validate`,
            {
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ||
            error.response?.data?.err ||
            'Something went wrong';

        console.error(message);
        
        return {
            valid: false,
        };
    }
};


export const getSessionState = async (sessionToken) => {
    try {
        const response = await axios.get(
            `${baseUrl}/api/sessions/${sessionToken}/state`,
            {
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ||
            error.response?.data?.err ||
            'Something went wrong';

        const err = new Error(message);
        err.status = error.response?.status;

        throw err;
    }
};

export const generateCoin = async (prompt) => {
    try {
        const response = await axios.post(
            `${baseUrl}/api/coins/generate`,
            { prompt },
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ||
            error.response?.data?.error ||
            'Image generation failed';

        throw new Error(message);
    }
};


export const deleteJourney = async (id, accessToken) => {
    try {
        const response = await axios.delete(
            `${baseUrl}/api/journeys/${id}`,
            {
                headers: authHeader(accessToken),
                withCredentials: true,
            }
        );

        return response.data;
    } catch (error) {
        const message =
            error.response?.data?.message ||
            'Failed to delete journey';

        throw new Error(message);
    }
};
