import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:8080';

// ─── Security Middleware ─────────────────────────────────────────────────────
app.use(helmet());
const isDev = process.env.NODE_ENV !== 'production';
app.use(
    cors({
        origin: (origin, callback) => {
            // In dev, allow any localhost origin (handles Vite port shifting to 8081/8082)
            if (!origin || (isDev && /^http:\/\/localhost:\d+$/.test(origin))) {
                return callback(null, true);
            }
            // In prod, strictly check CLIENT_URL (robust against trailing slashes)
            const cleanOrigin = origin.replace(/\/$/, '');
            const cleanClient = CLIENT_URL.replace(/\/$/, '');
            if (cleanOrigin === cleanClient) return callback(null, true);
            callback(new Error(`CORS: origin ${origin} not allowed`));
        },
        credentials: true,
    })
);

// ─── Rate Limiting ───────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// ─── General Middleware ──────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cookieParser());                          // Required for httpOnly refresh token cookie
app.use(express.json({ limit: '1mb' }));           // Reduced from 10mb — no large payloads expected
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});

// ─── API Routes ─────────────────────────────────────────────────────────────
import authRoutes from './routes/auth';
import centerRoutes from './routes/centers';
import donationRoutes from './routes/donations';
import bloodRequestRoutes from './routes/bloodRequests';
import campRoutes from './routes/camps';
import emergencyRoutes from './routes/emergency';
import userRoutes from './routes/users';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/centers', centerRoutes);
app.use('/api/v1/donations', donationRoutes);
app.use('/api/v1/blood-requests', bloodRequestRoutes);
app.use('/api/v1/camps', campRoutes);
app.use('/api/v1/emergency', emergencyRoutes);
app.use('/api/v1/users', userRoutes);



// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(`[ERROR] ${err.message}`);
    console.error(err.stack);
    res.status(500).json({
        error:
            process.env.NODE_ENV === 'production'
                ? 'Internal server error'
                : err.message,
    });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🩸 CrimsonConnect API running`);
    console.log(`   Port      : ${PORT}`);
    console.log(`   Env       : ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Client URL: ${CLIENT_URL}`);
    console.log(`   Health    : http://localhost:${PORT}/health\n`);

    // ── Startup security warnings ─────────────────────────────────────────────
    const warn = (msg: string) => console.warn(`\x1b[33m⚠️  SECURITY WARNING: ${msg}\x1b[0m`);
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
        warn('JWT_SECRET is missing or too short. Set a strong random secret in .env');
    if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.includes('replace_this'))
        warn('JWT_REFRESH_SECRET is not set or is still the default placeholder');
    if (!process.env.DATABASE_URL)
        warn('DATABASE_URL is not set — database queries will fail');
    if (process.env.NODE_ENV === 'production' && !process.env.EMAIL_FROM)
        warn('EMAIL_FROM is not set — email notifications will be silently skipped');
});

export default app;
