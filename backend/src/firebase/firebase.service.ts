/**
 * Firebase Admin Service
 * 
 * WHY: Wraps Firebase Admin SDK operations.
 * This service handles:
 * 1. SDK initialization (once, on app startup)
 * 2. Token verification for auth
 * 3. Firestore database access
 * 
 * PATTERN: Injectable service that other modules can depend on.
 * We use OnModuleInit to initialize Firebase when the app starts.
 */

import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { readFileSync, existsSync } from 'fs';

@Injectable()
export class FirebaseService implements OnModuleInit {
    private readonly logger = new Logger(FirebaseService.name);
    private _app: admin.app.App;
    private _db: admin.firestore.Firestore;
    private _auth: admin.auth.Auth;

    constructor(private configService: ConfigService) { }

    /**
     * Called automatically when the module initializes.
     * This is where we set up the Firebase Admin SDK.
     */
    async onModuleInit() {
        try {
            // Check if already initialized (prevents errors in hot reload)
            if (admin.apps.length > 0) {
                this._app = admin.apps[0]!;
                this._db = this._app.firestore();
                this._auth = this._app.auth();
                this.logger.log('Firebase Admin SDK already initialized');
                return;
            }

            // Try to load service account from file first
            const serviceAccountPath = this.configService.get<string>(
                'FIREBASE_SERVICE_ACCOUNT_PATH',
            );

            let credential: admin.credential.Credential;

            if (serviceAccountPath && existsSync(serviceAccountPath)) {
                // Option 1: Load from JSON file
                const serviceAccount = JSON.parse(
                    readFileSync(serviceAccountPath, 'utf-8'),
                );
                credential = admin.credential.cert(serviceAccount);
                this.logger.log('Firebase initialized with service account file');
            } else {
                // Option 2: Use individual environment variables
                const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
                const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
                const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY');

                if (projectId && clientEmail && privateKey) {
                    credential = admin.credential.cert({
                        projectId,
                        clientEmail,
                        // Handle escaped newlines in private key
                        privateKey: privateKey.replace(/\\n/g, '\n'),
                    });
                    this.logger.log('Firebase initialized with environment credentials');
                } else {
                    // Option 3: Use application default credentials (for Cloud Run, etc.)
                    credential = admin.credential.applicationDefault();
                    this.logger.log('Firebase initialized with application default credentials');
                }
            }

            this._app = admin.initializeApp({
                credential,
                projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
            });

            this._db = this._app.firestore();
            this._auth = this._app.auth();

            this.logger.log('Firebase Admin SDK initialized successfully');
        } catch (error) {
            this.logger.error('Failed to initialize Firebase Admin SDK', error);
            throw error;
        }
    }

    /**
     * Get Firestore database instance
     */
    get db(): admin.firestore.Firestore {
        return this._db;
    }

    /**
     * Get Firebase Auth instance
     */
    get auth(): admin.auth.Auth {
        return this._auth;
    }

    /**
     * Verify a Firebase ID token
     * 
     * WHY: Called by the auth guard to validate tokens from the frontend.
     * Returns the decoded token with user info (uid, email, etc.)
     */
    async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
        try {
            return await this._auth.verifyIdToken(idToken);
        } catch (error) {
            this.logger.error('Token verification failed', error);
            throw error;
        }
    }

    /**
     * Helper to get a Firestore collection reference
     */
    collection(name: string): admin.firestore.CollectionReference {
        return this._db.collection(name);
    }
}
