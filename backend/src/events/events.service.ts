/**
 * Events Service
 * 
 * WHY: Handles webhook events from external services.
 * This is the "third-party integration" component of the project.
 * 
 * REAL-WORLD EXAMPLE:
 * - Stripe sends a webhook when a payment succeeds
 * - Mailchimp sends a webhook when someone opens an email
 * - We record these events and update campaign metrics
 */

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { WebhookEventDto, EventResponseDto, EventType } from './dto';
import { Timestamp } from 'firebase-admin/firestore';

const COLLECTION = 'events';

@Injectable()
export class EventsService {
    private readonly logger = new Logger(EventsService.name);

    constructor(
        private readonly firebaseService: FirebaseService,
        private readonly campaignsService: CampaignsService,
    ) { }

    /**
     * Process an incoming webhook event
     * 
     * FLOW:
     * 1. Validate the campaign exists
     * 2. Store the event
     * 3. Update campaign metrics
     * 4. Return the event
     */
    async processWebhook(dto: WebhookEventDto): Promise<EventResponseDto> {
        this.logger.log(`Processing webhook: ${dto.type} for campaign ${dto.campaignId}`);

        // Get the campaign to find the userId
        const campaignDoc = await this.firebaseService
            .collection('campaigns')
            .doc(dto.campaignId)
            .get();

        if (!campaignDoc.exists) {
            throw new NotFoundException(`Campaign ${dto.campaignId} not found`);
        }

        const campaign = campaignDoc.data()!;

        // Store the event
        const eventData = {
            campaignId: dto.campaignId,
            userId: campaign.userId,
            type: dto.type,
            source: dto.source || 'unknown',
            metadata: dto.metadata || {},
            createdAt: Timestamp.now(),
        };

        const docRef = await this.firebaseService.collection(COLLECTION).add(eventData);

        // Update campaign metrics based on event type
        const metrics: { clicks?: number; conversions?: number } = {};

        if (dto.type === EventType.CLICK) {
            metrics.clicks = 1;
        } else if (dto.type === EventType.CONVERSION) {
            metrics.conversions = 1;
        }

        if (Object.keys(metrics).length > 0) {
            await this.campaignsService.incrementMetrics(dto.campaignId, metrics);
        }

        this.logger.log(`Event stored: ${docRef.id}`);

        return this.toResponseDto({ id: docRef.id, ...eventData });
    }

    /**
     * Get events for a specific campaign
     */
    async findByCampaign(
        userId: string,
        campaignId: string,
    ): Promise<EventResponseDto[]> {
        // Verify ownership first
        await this.campaignsService.findOne(userId, campaignId);

        const snapshot = await this.firebaseService
            .collection(COLLECTION)
            .where('campaignId', '==', campaignId)
            .orderBy('createdAt', 'desc')
            .limit(100) // Limit for performance
            .get();

        return snapshot.docs.map((doc) =>
            this.toResponseDto({ id: doc.id, ...doc.data() }),
        );
    }

    private toResponseDto(data: Record<string, unknown>): EventResponseDto {
        const createdAt = data.createdAt as Timestamp;

        return {
            id: data.id as string,
            campaignId: data.campaignId as string,
            userId: data.userId as string,
            type: data.type as EventType,
            source: data.source as string,
            metadata: (data.metadata as Record<string, unknown>) || {},
            createdAt: createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        };
    }
}
