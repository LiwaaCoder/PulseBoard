/**
 * App Module - Root Module
 * 
 * WHY: The root module ties together all feature modules.
 * NestJS starts from this module and imports all others.
 * 
 * CONFIGURATION:
 * - ConfigModule: Loads .env variables
 * - FirebaseModule: Firebase Admin SDK
 * - EmailModule: Email service
 * - Feature modules: Campaigns, Events, Analytics
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FirebaseModule } from './firebase';
import { EmailModule } from './email';
import { CampaignsModule } from './campaigns';
import { EventsModule } from './events';
import { AnalyticsModule } from './analytics';

@Module({
  imports: [
    // Load environment variables first
    ConfigModule.forRoot({
      isGlobal: true, // Available everywhere without importing
      envFilePath: '.env',
    }),

    // Core modules
    FirebaseModule.forRoot(),
    EmailModule,

    // Feature modules
    CampaignsModule,
    EventsModule,
    AnalyticsModule,
  ],
})
export class AppModule { }
