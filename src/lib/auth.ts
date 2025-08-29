import type { Request, Response, NextFunction }  from 'express';
import jwt from 'jsonwebtoken'
import { Role } from "../../generated/prisma/index.js";

declare global {
    namespace Express {
        export interface Request {
            user?: {
                userId: string,
                role: Role,
            }
        }
    }
}

// middleware for check jwt token
export const authMiddleware = (request: Request, response: Response, next: NextFunction) => {
    const token = request.cookies.access_token;
    if (!token) {
        return response.status(401).json({ message: 'No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string, role: Role };
        request.user = {
            userId: decoded.userId,
            role: decoded.role,
        };
        next();
    } catch (err) {
        return response.status(401).json({ message: 'Invalid token.' });
    }
}

export const adminMiddleware = (request: Request, response: Response, next: NextFunction) => {
    if (!request.user || request.user.role !== 'ADMIN') {
        return response.status(403).json({ message: 'Acces denied. Admin role required.' })
    }
    next()
}