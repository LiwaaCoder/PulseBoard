/**
 * API Client
 * 
 * WHY: Centralized HTTP client for backend communication.
 * Handles:
 * - Base URL configuration
 * - Authentication headers
 * - Error handling
 * 
 * PATTERN: All API calls go through this client.
 * Makes it easy to add logging, retry logic, etc.
 */

import { auth } from './firebase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    /**
     * Get the current user's ID token for API authentication
     */
    private async getAuthToken(): Promise<string | null> {
        if (!auth) return null;
        const user = auth.currentUser;
        if (!user) return null;
        return user.getIdToken();
    }

    /**
     * Make an authenticated request
     */
    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = await this.getAuthToken();

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...options,
            headers,
        });

        // Handle non-OK responses
        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: response.statusText,
            }));
            throw new Error(error.message || 'API request failed');
        }

        // Handle empty responses (e.g., 204 No Content)
        if (response.status === 204) {
            return undefined as T;
        }

        return response.json();
    }

    // Campaign endpoints
    async getCampaigns() {
        return this.request<Campaign[]>('/api/campaigns');
    }

    async getCampaign(id: string) {
        return this.request<Campaign>(`/api/campaigns/${id}`);
    }

    async createCampaign(data: CreateCampaignInput) {
        return this.request<Campaign>('/api/campaigns', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateCampaign(id: string, data: UpdateCampaignInput) {
        return this.request<Campaign>(`/api/campaigns/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    async deleteCampaign(id: string) {
        return this.request<void>(`/api/campaigns/${id}`, {
            method: 'DELETE',
        });
    }

    // Analytics endpoints
    async getOverviewStats() {
        return this.request<OverviewStats>('/api/analytics/overview');
    }

    async getCampaignAnalytics(id: string) {
        return this.request<CampaignAnalytics>(`/api/analytics/campaigns/${id}`);
    }

    // Events endpoints
    async getCampaignEvents(campaignId: string) {
        return this.request<WebhookEvent[]>(`/api/campaigns/${campaignId}/events`);
    }
}

// Types
export interface Campaign {
    id: string;
    userId: string;
    name: string;
    status: 'draft' | 'active' | 'paused' | 'completed';
    budget: number;
    spent: number;
    clicks: number;
    conversions: number;
    channel: 'email' | 'social' | 'paid' | 'organic';
    startDate: string;
    endDate: string | null;
    createdAt: string;
    updatedAt: string;
    budgetRemaining: number;
    conversionRate: number;
}

export interface CreateCampaignInput {
    name: string;
    status?: Campaign['status'];
    budget: number;
    channel: Campaign['channel'];
    startDate: string;
    endDate?: string;
}

export interface UpdateCampaignInput {
    name?: string;
    status?: Campaign['status'];
    budget?: number;
    channel?: Campaign['channel'];
    startDate?: string;
    endDate?: string;
}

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

export interface WebhookEvent {
    id: string;
    campaignId: string;
    type: 'click' | 'conversion' | 'impression' | 'unsubscribe';
    source: string;
    metadata: Record<string, unknown>;
    createdAt: string;
}

// Export singleton instance
export const api = new ApiClient(API_URL);
