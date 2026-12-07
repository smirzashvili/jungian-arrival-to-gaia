import { pool } from '../db/index.js';
import { signJwt, verifyJwt } from '../utils/jwt.js';
import { APP_TOKEN_ISSUER } from '../middlewares/auth.js';

// Values the website must put in the SSO token (see wordpress/heroine-quest-sso.php)
const SSO_ISSUER = process.env.PLATFORM_SSO_ISSUER || 'jungiancoachingschool.com';
const SSO_AUDIENCE = process.env.PLATFORM_SSO_AUDIENCE || 'heroinequestapp';

const APP_SESSION_SECONDS = Number(process.env.APP_SESSION_SECONDS) || 12 * 60 * 60;

// One-time use protection for SSO tokens (they live ~60s, so memory is enough).
const usedSsoTokenIds = new Map();

const markSsoTokenUsed = (jti, exp) => {
    const now = Math.floor(Date.now() / 1000);

    for (const [id, expiresAt] of usedSsoTokenIds) {
        if (expiresAt < now) usedSsoTokenIds.delete(id);
    }

    if (usedSsoTokenIds.has(jti)) return false;

    usedSsoTokenIds.set(jti, exp);
    return true;
};

// POST /api/auth/sso  { token }
// Exchanges the short-lived token signed by the website for an app session token.
export const exchangeSsoToken = async (req, res) => {
    try {
        const { token } = req.body || {};

        const payload = verifyJwt(token, process.env.PLATFORM_SSO_SECRET, {
            issuer: SSO_ISSUER,
            audience: SSO_AUDIENCE,
        });

        if (!payload) {
            return res.status(401).json({ message: 'Invalid or expired login link' });
        }

        const role = String(payload.role || '').toUpperCase();

        if (!payload.sub || !['ADMIN', 'COACH'].includes(role)) {
            return res.status(403).json({ message: 'You do not have access to this app' });
        }

        if (!payload.jti || !markSsoTokenUsed(payload.jti, payload.exp)) {
            return res.status(401).json({ message: 'This login link was already used' });
        }

        const user = {
            userId: String(payload.sub),
            role,
            name: payload.name || null,
            email: payload.email || null,
        };

        // Remember the coach/admin so dashboards can show names.
        await pool.query(
            `
            INSERT INTO platform_users (id, role, name, email, last_login_at)
            VALUES ($1, $2, $3, $4, NOW())
            ON CONFLICT (id) DO UPDATE SET
                role = EXCLUDED.role,
                name = EXCLUDED.name,
                email = EXCLUDED.email,
                last_login_at = NOW()
            `,
            [user.userId, user.role, user.name, user.email]
        );

        const appToken = signJwt(
            {
                iss: APP_TOKEN_ISSUER,
                sub: user.userId,
                role: user.role,
                name: user.name,
                email: user.email,
            },
            process.env.APP_JWT_SECRET,
            APP_SESSION_SECONDS
        );

        res.json({ token: appToken, user });
    } catch (error) {
        console.error('SSO exchange error:', error);

        res.status(500).json({ message: 'Login failed' });
    }
};

// GET /api/auth/me  (requires authenticatePlatformUser)
export const getMe = (req, res) => {
    res.json({ user: req.user });
};
