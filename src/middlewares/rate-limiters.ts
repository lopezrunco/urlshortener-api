import { rateLimit } from "express-rate-limit"

export const createUrlLimiter = rateLimit({
    windowMs: 60000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests.' }
})

export const redirectLimiter = rateLimit({
    windowMs: 60000,
    limit: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests.' }
})