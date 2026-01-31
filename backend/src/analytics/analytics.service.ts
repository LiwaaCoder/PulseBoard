/**
 * Analytics Service
 * 
 * WHY: Provides aggregated data for the dashboard.
 * Instead of loading all campaigns and calculating on the frontend,
 * we do the aggregation on the backend for better performance.
 */

import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

export interface OverviewStats {
    totalCampaigns: number;
    activeCampaigns: number;
    totalBudget: number;
    totalSpent: number;
    totalClicks: number;
    totalConversions: number;
    averageConversionRate: number;
}

export interface CampaignAnalytics {
    dailyClicks: { date: string; count: number }[];
    dailyConversions: { date: string; count: number }[];
    totalEvents: number;
}

@Injectable()
export class AnalyticsService {
    constructor(private readonly firebaseService: FirebaseService) { }

    /**
     * Get overview statistics for the dashboard
     */
    async getOverview(userId: string): Promise<OverviewStats> {
        const snapshot = await this.firebaseService
            .collection('campaigns')
            .where('userId', '==', userId)
            .get();

        const stats: OverviewStats = {
            totalCampaigns: 0,
            activeCampaigns: 0,
            totalBudget: 0,
            totalSpent: 0,
            totalClicks: 0,
            totalConversions: 0,
            averageConversionRate: 0,
        };

        snapshot.docs.forEach((doc) => {
            const data = doc.data();
            stats.totalCampaigns++;

            if (data.status === 'active') {
                stats.activeCampaigns++;
            }

            stats.totalBudget += data.budget || 0;
            stats.totalSpent += data.spent || 0;
            stats.totalClicks += data.clicks || 0;
            stats.totalConversions += data.conversions || 0;
        });

        // Calculate average conversion rate
        if (stats.totalClicks > 0) {
            stats.averageConversionRate =
                (stats.totalConversions / stats.totalClicks) * 100;
        }

        return stats;
    }

    /**
     * Get detailed analytics for a specific campaign
     */
    async getCampaignAnalytics(
        userId: string,
        campaignId: string,
    ): Promise<CampaignAnalytics> {
        // Verify ownership first by checking campaign exists and belongs to user
        const campaignDoc = await this.firebaseService
            .collection('campaigns')
            .doc(campaignId)
            .get();

        if (!campaignDoc.exists || campaignDoc.data()?.userId !== userId) {
            return {
                dailyClicks: [],
                dailyConversions: [],
                totalEvents: 0,
            };
        }

        // Get events for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const eventsSnapshot = await this.firebaseService
            .collection('events')
            .where('campaignId', '==', campaignId)
            .where('createdAt', '>=', thirtyDaysAgo)
            .orderBy('createdAt', 'asc')
            .get();

        // Aggregate by day
        const clicksByDay = new Map<string, number>();
        const conversionsByDay = new Map<string, number>();

        eventsSnapshot.docs.forEach((doc) => {
            const data = doc.data();
            const date = data.createdAt.toDate().toISOString().split('T')[0];

            if (data.type === 'click') {
                clicksByDay.set(date, (clicksByDay.get(date) || 0) + 1);
            } else if (data.type === 'conversion') {
                conversionsByDay.set(date, (conversionsByDay.get(date) || 0) + 1);
            }
        });

        return {
            dailyClicks: Array.from(clicksByDay.entries()).map(([date, count]) => ({
                date,
                count,
            })),
            dailyConversions: Array.from(conversionsByDay.entries()).map(
                ([date, count]) => ({ date, count }),
            ),
            totalEvents: eventsSnapshot.size,
        };
    }
}
