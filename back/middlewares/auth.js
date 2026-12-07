import { verifyJwt } from '../utils/jwt.js';

export const APP_TOKEN_ISSUER = 'heroinequestapp';

// Verifies the app's own session token (issued by POST /api/auth/sso)
// and returns { userId, role, name, email } or null.
export const verifyPlatformUser = async (token) => {
    if (!token) {
        return null;
    }

    // Mock authentication is only allowed in local development.
    if (
        process.env.NODE_ENV !== 'production' &&
        process.env.DEV_AUTH_ENABLED === 'true'
    ) {
        if (token === "local-admin-token-123") {
            return {
                userId: 'local-admin-001',
                role: 'ADMIN',
                name: 'Local Admin',
                email: null,
            };
        }

        if (token === "local-coach-token-123") {
            return {
                userId: "local-coach-001",
                role: 'COACH',
                name: 'Local Coach',
                email: null,
            };
        }
    }

    const payload = verifyJwt(token, process.env.APP_JWT_SECRET, {
        issuer: APP_TOKEN_ISSUER,
    });

    if (!payload || !['ADMIN', 'COACH'].includes(payload.role)) {
        return null;
    }

    return {
        userId: String(payload.sub),
        role: payload.role,
        name: payload.name || null,
        email: payload.email || null,
    };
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
