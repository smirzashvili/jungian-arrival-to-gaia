import axios from 'axios';

const baseUrl = 'http://localhost:3001' // ""

export const createJourney = async (data) => {
    try {
        const response = await axios.post(
            `${baseUrl}/api/journeys`,
            data,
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
            error.response?.data?.err ||
            error.response?.data?.message ||
            'Something went wrong';

        console.log(error)
        throw new Error(message);
    }
};

export const getJourneys = async () => {
    try {
        const response = await axios.get(
            `${baseUrl}/api/journeys`,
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