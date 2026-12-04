import axios from 'axios';

const baseUrl = '' // ""
// const baseUrl = 'http://192.168.0.100:3001'\


export const createJourney = async (data, accessToken = "local-coach-token-123") => {
    try {
        const response = await axios.post(
            `${baseUrl}/api/journeys`,
            data,
            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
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

export const getJourneys = async (accessToken = "local-coach-token-123") => {
    try {
        const response = await axios.get(
            `${baseUrl}/api/journeys`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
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

export const completeStage = async (sessionToken, stageNumber) => {
    try {
        const response = await axios.post(
            `${baseUrl}/api/sessions/${sessionToken}/stages/${stageNumber}/complete`,
            null,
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

export const saveProgress = async (sessionToken, currentStep) => {
    try {
        const response = await axios.patch(
            `${baseUrl}/api/sessions/${sessionToken}/progress`,
            { currentStep },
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
