/**
 * Events Controller
 * 
 * IMPORTANT: The webhook endpoint is PUBLIC (no auth)
 * because external services can't authenticate with Firebase.
 * 
 * SECURITY CONSIDERATIONS (for production):
 * - Verify webhook signatures (Stripe, GitHub, etc. sign their webhooks)
 * - Use a secret token in the URL or headers
 * - Rate limit the webhook endpoint
 */

import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { WebhookEventDto, EventResponseDto } from './dto';
import { FirebaseAuthGuard } from '../common/guards';
import type { AuthenticatedUser } from '../common/guards';
import { CurrentUser } from '../common/decorators';

@Controller('api')
export class EventsController {
    constructor(private readonly eventsService: EventsService) { }

    /**
     * PUBLIC endpoint for receiving webhooks
     * POST /api/webhooks/events
     * 
     * WHY no auth: External services (Stripe, etc.) can't provide
     * Firebase tokens. In production, use webhook signatures instead.
     */
    @Post('webhooks/events')
    async handleWebhook(
        @Body() webhookEventDto: WebhookEventDto,
    ): Promise<EventResponseDto> {
        return this.eventsService.processWebhook(webhookEventDto);
    }

    /**
     * Get events for a campaign (authenticated)
     * GET /api/campaigns/:id/events
     */
    @Get('campaigns/:id/events')
    @UseGuards(FirebaseAuthGuard)
    async getEvents(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') campaignId: string,
    ): Promise<EventResponseDto[]> {
        return this.eventsService.findByCampaign(user.uid, campaignId);
    }
}
