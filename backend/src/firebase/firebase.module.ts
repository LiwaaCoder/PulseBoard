/**
 * Firebase Admin Module
 * 
 * WHY: Centralizes Firebase Admin SDK initialization.
 * The admin SDK is used on the backend to:
 * 1. Verify ID tokens from Firebase Auth
 * 2. Access Firestore with admin privileges
 * 
 * PATTERN: We use a dynamic module with forRoot() to allow
 * configuration injection. This is a common NestJS pattern.
 */

import { Module, Global, DynamicModule } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Global() // Makes this module available everywhere without importing
@Module({})
export class FirebaseModule {
  static forRoot(): DynamicModule {
    return {
      module: FirebaseModule,
      providers: [FirebaseService],
      exports: [FirebaseService],
    };
  }
}
