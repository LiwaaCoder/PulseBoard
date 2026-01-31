/**
 * Firebase Auth Guard
 * 
 * WHY: Protects API endpoints by requiring valid Firebase ID tokens.
 * 
 * HOW IT WORKS:
 * 1. Client sends request with "Authorization: Bearer <token>" header
 * 2. Guard extracts the token
 * 3. Firebase Admin SDK verifies the token
 * 4. If valid, attach user info to request and allow access
 * 5. If invalid, reject with 401 Unauthorized
 * 
 * PATTERN: NestJS Guards run before the route handler.
 * They return true (allow) or false (deny).
 */

import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
    Logger,
} from '@nestjs/common';
import { FirebaseService } from '../../firebase/firebase.service';

export interface AuthenticatedUser {
    uid: string;
    email: string;
    emailVerified: boolean;
}

export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
    private readonly logger = new Logger(FirebaseAuthGuard.name);

    constructor(private readonly firebaseService: FirebaseService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        // Check for Authorization header
        if (!authHeader) {
            throw new UnauthorizedException('No authorization header provided');
        }

        // Extract token from "Bearer <token>" format
        const [bearer, token] = authHeader.split(' ');

        if (bearer !== 'Bearer' || !token) {
            throw new UnauthorizedException('Invalid authorization header format');
        }

        try {
            // Verify the token with Firebase Admin SDK
            const decodedToken = await this.firebaseService.verifyIdToken(token);

            // Attach user info to request for use in controllers
            request.user = {
                uid: decodedToken.uid,
                email: decodedToken.email || '',
                emailVerified: decodedToken.email_verified || false,
            } as AuthenticatedUser;

            return true;
        } catch (error) {
            this.logger.warn(`Token verification failed: ${error}`);
            throw new UnauthorizedException('Invalid or expired token');
        }
    }
}
