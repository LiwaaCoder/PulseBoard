/**
 * Custom hooks for API data fetching
 * 
 * WHY: Encapsulate fetching logic for reuse across components.
 * These hooks handle loading, error, and data states.
 * 
 * PATTERN: Custom hooks that return { data, loading, error, refetch }
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { api, Campaign, OverviewStats, CampaignAnalytics, WebhookEvent } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

interface UseApiResult<T> {
    data: T | null;
    loading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

/**
 * Hook to fetch dashboard overview stats
 */
export function useOverviewStats(): UseApiResult<OverviewStats> {
    const { user } = useAuth();
    const [data, setData] = useState<OverviewStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        if (!user) return;

        setLoading(true);
        setError(null);

        try {
            const stats = await api.getOverviewStats();
            setData(stats);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch stats'));
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
}

/**
 * Hook to fetch all campaigns
 */
export function useCampaigns(): UseApiResult<Campaign[]> {
    const { user } = useAuth();
    const [data, setData] = useState<Campaign[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        if (!user) return;

        setLoading(true);
        setError(null);

        try {
            const campaigns = await api.getCampaigns();
            setData(campaigns);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch campaigns'));
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
}

/**
 * Hook to fetch a single campaign
 */
export function useCampaign(id: string): UseApiResult<Campaign> {
    const { user } = useAuth();
    const [data, setData] = useState<Campaign | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        if (!user || !id) return;

        setLoading(true);
        setError(null);

        try {
            const campaign = await api.getCampaign(id);
            setData(campaign);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch campaign'));
        } finally {
            setLoading(false);
        }
    }, [user, id]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
}

/**
 * Hook to fetch campaign analytics
 */
export function useCampaignAnalytics(id: string): UseApiResult<CampaignAnalytics> {
    const { user } = useAuth();
    const [data, setData] = useState<CampaignAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        if (!user || !id) return;

        setLoading(true);
        setError(null);

        try {
            const analytics = await api.getCampaignAnalytics(id);
            setData(analytics);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch analytics'));
        } finally {
            setLoading(false);
        }
    }, [user, id]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
}

/**
 * Hook to fetch campaign events
 */
export function useCampaignEvents(campaignId: string): UseApiResult<WebhookEvent[]> {
    const { user } = useAuth();
    const [data, setData] = useState<WebhookEvent[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refetch = useCallback(async () => {
        if (!user || !campaignId) return;

        setLoading(true);
        setError(null);

        try {
            const events = await api.getCampaignEvents(campaignId);
            setData(events);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch events'));
        } finally {
            setLoading(false);
        }
    }, [user, campaignId]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
}
