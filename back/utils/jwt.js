import crypto from 'node:crypto';

// Minimal HS256 JWT helpers (no external dependency).
// Used for:
//   1. Verifying the short-lived SSO token signed by the main website (PLATFORM_SSO_SECRET)
//   2. Signing / verifying the app's own session token (APP_JWT_SECRET)

const base64url = (input) =>
    Buffer.from(input).toString('base64url');

const hmac = (data, secret) =>
    crypto.createHmac('sha256', secret).update(data).digest('base64url');

export const signJwt = (payload, secret, expiresInSeconds) => {
    if (!secret) throw new Error('JWT secret is not configured');

    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const body = { ...payload, iat: now, exp: now + expiresInSeconds };

    const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(body))}`;

    return `${unsigned}.${hmac(unsigned, secret)}`;
};

// Returns the payload if the signature, expiry and (optional) issuer/audience are valid, otherwise null.
export const verifyJwt = (token, secret, { issuer, audience, clockToleranceSeconds = 30 } = {}) => {
    if (!secret || typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;

    let header;
    let payload;

    try {
        header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
        payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    } catch {
        return null;
    }

    if (header.alg !== 'HS256') return null;

    const expected = Buffer.from(hmac(`${encodedHeader}.${encodedPayload}`, secret));
    const actual = Buffer.from(signature);

    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        return null;
    }

    const now = Math.floor(Date.now() / 1000);

    if (typeof payload.exp !== 'number' || payload.exp + clockToleranceSeconds < now) return null;
    if (typeof payload.iat === 'number' && payload.iat - clockToleranceSeconds > now) return null;
    if (issuer && payload.iss !== issuer) return null;
    if (audience && payload.aud !== audience) return null;

    return payload;
};
