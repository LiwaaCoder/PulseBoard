/**
 * Campaigns Service
 * 
 * WHY: Encapsulates all business logic for campaign operations.
 * Controllers should be thin - they just handle HTTP and call services.
 * 
 * PATTERN: Services contain the "meat" of your application.
 * They're reusable (can be called from controllers, other services, etc.)
 * and testable (easy to mock dependencies).
 */

import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    Logger,
} from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import {
    CreateCampaignDto,
    UpdateCampaignDto,
    CampaignResponseDto,
    CampaignStatus,
} from './dto';
import { Timestamp } from 'firebase-admin/firestore';

// Firestore collection name
const COLLECTION = 'campaigns';

@Injectable()
export class CampaignsService {
    private readonly logger = new Logger(CampaignsService.name);

    constructor(private readonly firebaseService: FirebaseService) { }

    /**
     * Create a new campaign
     */
    async create(
        userId: string,
        dto: CreateCampaignDto,
    ): Promise<CampaignResponseDto> {
        const now = Timestamp.now();

        // Prepare the document data
        const campaignData = {
            userId,
            name: dto.name,
            status: dto.status || CampaignStatus.DRAFT,
            budget: dto.budget,
            spent: 0, // New campaigns start with no spent
            clicks: 0,
            conversions: 0,
            channel: dto.channel,
            startDate: Timestamp.fromDate(new Date(dto.startDate)),
            endDate: dto.endDate ? Timestamp.fromDate(new Date(dto.endDate)) : null,
            createdAt: now,
            updatedAt: now,
        };

        // Add to Firestore
        const docRef = await this.firebaseService.collection(COLLECTION).add(campaignData);

        this.logger.log(`Campaign created: ${docRef.id} by user ${userId}`);

        return this.toResponseDto({ id: docRef.id, ...campaignData });
    }

    /**
     * Get all campaigns for a user
     */
    async findAllByUser(userId: string): Promise<CampaignResponseDto[]> {
        const snapshot = await this.firebaseService
            .collection(COLLECTION)
            .where('userId', '==', userId)
            .orderBy('createdAt', 'desc')
            .get();

        return snapshot.docs.map((doc) =>
            this.toResponseDto({ id: doc.id, ...doc.data() }),
        );
    }

    /**
     * Get a single campaign by ID
     * Includes ownership check for security
     */
    async findOne(userId: string, campaignId: string): Promise<CampaignResponseDto> {
        const doc = await this.firebaseService
            .collection(COLLECTION)
            .doc(campaignId)
            .get();

        if (!doc.exists) {
            throw new NotFoundException(`Campaign ${campaignId} not found`);
        }

        const data = doc.data()!;

        // Security: Ensure user owns this campaign
        if (data.userId !== userId) {
            throw new ForbiddenException('You do not have access to this campaign');
        }

        return this.toResponseDto({ id: doc.id, ...data });
    }

    /**
     * Update a campaign
     */
    async update(
        userId: string,
        campaignId: string,
        dto: UpdateCampaignDto,
    ): Promise<CampaignResponseDto> {
        // First verify ownership
        await this.findOne(userId, campaignId);

        // Prepare update data
        const updateData: Record<string, unknown> = {
            updatedAt: Timestamp.now(),
        };

        // Only include provided fields
        if (dto.name !== undefined) updateData.name = dto.name;
        if (dto.status !== undefined) updateData.status = dto.status;
        if (dto.budget !== undefined) updateData.budget = dto.budget;
        if (dto.channel !== undefined) updateData.channel = dto.channel;
        if (dto.startDate !== undefined) {
            updateData.startDate = Timestamp.fromDate(new Date(dto.startDate));
        }
        if (dto.endDate !== undefined) {
            updateData.endDate = dto.endDate
                ? Timestamp.fromDate(new Date(dto.endDate))
                : null;
        }

        await this.firebaseService
            .collection(COLLECTION)
            .doc(campaignId)
            .update(updateData);

        this.logger.log(`Campaign updated: ${campaignId}`);

        // Return updated document
        return this.findOne(userId, campaignId);
    }

    /**
     * Delete a campaign
     */
    async remove(userId: string, campaignId: string): Promise<void> {
        // First verify ownership
        await this.findOne(userId, campaignId);

        await this.firebaseService.collection(COLLECTION).doc(campaignId).delete();

        this.logger.log(`Campaign deleted: ${campaignId}`);
    }

    /**
     * Increment campaign metrics (used by webhook events)
     */
    async incrementMetrics(
        campaignId: string,
        metrics: { clicks?: number; conversions?: number; spent?: number },
    ): Promise<void> {
        const docRef = this.firebaseService.collection(COLLECTION).doc(campaignId);

        // Use Firestore increment for atomic updates
        const updates: Record<string, unknown> = {
            updatedAt: Timestamp.now(),
        };

        // Import FieldValue for increment
        const { FieldValue } = await import('firebase-admin/firestore');

        if (metrics.clicks) {
            updates.clicks = FieldValue.increment(metrics.clicks);
        }
        if (metrics.conversions) {
            updates.conversions = FieldValue.increment(metrics.conversions);
        }
        if (metrics.spent) {
            updates.spent = FieldValue.increment(metrics.spent);
        }

        await docRef.update(updates);

        this.logger.log(`Metrics updated for campaign: ${campaignId}`);
    }

    /**
     * Transform Firestore document to response DTO
     * 
     * WHY: Firestore returns Timestamps, we need ISO strings for JSON.
     * Also calculates computed fields like budgetRemaining.
     */
    private toResponseDto(data: Record<string, unknown>): CampaignResponseDto {
        const budget = data.budget as number;
        const spent = data.spent as number;
        const clicks = data.clicks as number;
        const conversions = data.conversions as number;

        return {
            id: data.id as string,
            userId: data.userId as string,
            name: data.name as string,
            status: data.status as CampaignStatus,
            budget,
            spent,
            clicks,
            conversions,
            channel: data.channel as CampaignResponseDto['channel'],
            startDate: this.timestampToIso(data.startDate),
            endDate: data.endDate ? this.timestampToIso(data.endDate) : null,
            createdAt: this.timestampToIso(data.createdAt),
            updatedAt: this.timestampToIso(data.updatedAt),
            // Computed fields
            budgetRemaining: budget - spent,
            conversionRate: clicks > 0 ? (conversions / clicks) * 100 : 0,
        };
    }

    /**
     * Convert Firestore Timestamp to ISO string
     */
    private timestampToIso(timestamp: unknown): string {
        if (timestamp instanceof Timestamp) {
            return timestamp.toDate().toISOString();
        }
        return new Date().toISOString();
    }
}
