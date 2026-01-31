/**
 * Campaigns Module
 * 
 * WHY: NestJS modules group related functionality.
 * This module contains everything related to campaigns:
 * - Controller (HTTP endpoints)
 * - Service (business logic)
 * 
 * PATTERN: Feature modules keep code organized and maintainable.
 */

import { Module } from '@nestjs/common';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

@Module({
    controllers: [CampaignsController],
    providers: [CampaignsService],
    exports: [CampaignsService], // Export so other modules can use it
})
export class CampaignsModule { }
