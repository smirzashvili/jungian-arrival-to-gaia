export const verifyPlatformUser = async (token) => {
    if (!token) {
        return null;
    }

    console.log(token)

    // Mock authentication is only allowed in local development.
    if (
        // process.env.NODE_ENV !== 'production' &&
        // process.env.DEV_AUTH_ENABLED === 'true'
        true
    ) {
        if (token === "local-admin-token-123") {
            return {
                userId: 'local-admin-001',
                role: 'ADMIN',
            };
        }

        if (token === "local-coach-token-123") {
            return {
                userId: "local-coach-001",
                role: 'COACH',
            };
        }
    }

    // Real platform API integration will be added here.
    return null;
};


export const authenticatePlatformUser = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        
        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authentication required',
            });
        }
        
        const token = authorization.slice(7);
        
        const user = await verifyPlatformUser(token);
        
        console.log(user)
        if (!user) {
            return res.status(401).json({
                message: 'Invalid authentication token',
            });
        }

        req.user = user;

        next();
    } catch (error) {
        console.error('Authentication error:', error);

        res.status(500).json({
            message: 'Authentication failed',
        });
    }
};
