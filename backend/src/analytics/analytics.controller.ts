import {
    Controller,
    Get,
    Param,
    UseGuards,
} from '@nestjs/common';
import { AnalyticsService, OverviewStats, CampaignAnalytics } from './analytics.service';
import { FirebaseAuthGuard } from '../common/guards';
import type { AuthenticatedUser } from '../common/guards';
import { CurrentUser } from '../common/decorators';

@Controller('api/analytics')
@UseGuards(FirebaseAuthGuard)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    /**
     * Get dashboard overview stats
     * GET /api/analytics/overview
     */
    @Get('overview')
    async getOverview(
        @CurrentUser() user: AuthenticatedUser,
    ): Promise<OverviewStats> {
        return this.analyticsService.getOverview(user.uid);
    }

    /**
     * Get analytics for a specific campaign
     * GET /api/analytics/campaigns/:id
     */
    @Get('campaigns/:id')
    async getCampaignAnalytics(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') campaignId: string,
    ): Promise<CampaignAnalytics> {
        return this.analyticsService.getCampaignAnalytics(user.uid, campaignId);
    }
}
