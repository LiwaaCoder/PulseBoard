/**
 * Dashboard Overview Page
 * 
 * Displays KPIs and recent campaigns.
 */

'use client';

import Link from 'next/link';
import { useOverviewStats, useCampaigns } from '@/hooks';
import { StatCard, CampaignTable } from '@/components/dashboard';
import { Button, Card, CardHeader, CardContent, Spinner } from '@/components/ui';

export default function DashboardPage() {
    const { data: stats, loading: statsLoading } = useOverviewStats();
    const { data: campaigns, loading: campaignsLoading } = useCampaigns();

    const formatCurrency = (cents: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
        }).format(cents / 100);
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500">Monitor your marketing performance</p>
                </div>
                <Link href="/dashboard/campaigns/new">
                    <Button>+ New Campaign</Button>
                </Link>
            </div>

            {/* Stats Grid */}
            {statsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <Card key={i} className="p-6 animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                            <div className="h-8 bg-gray-200 rounded w-3/4" />
                        </Card>
                    ))}
                </div>
            ) : stats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        title="Total Campaigns"
                        value={stats.totalCampaigns}
                        subtitle={`${stats.activeCampaigns} active`}
                        icon={<span className="text-2xl">🎯</span>}
                    />
                    <StatCard
                        title="Total Budget"
                        value={formatCurrency(stats.totalBudget)}
                        subtitle={`${formatCurrency(stats.totalSpent)} spent`}
                        icon={<span className="text-2xl">💰</span>}
                    />
                    <StatCard
                        title="Total Clicks"
                        value={stats.totalClicks.toLocaleString()}
                        icon={<span className="text-2xl">👆</span>}
                    />
                    <StatCard
                        title="Conversion Rate"
                        value={`${stats.averageConversionRate.toFixed(2)}%`}
                        subtitle={`${stats.totalConversions} conversions`}
                        icon={<span className="text-2xl">📈</span>}
                    />
                </div>
            ) : null}

            {/* Campaigns Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">Campaigns</h2>
                        <Link
                            href="/dashboard/campaigns"
                            className="text-sm text-indigo-600 hover:text-indigo-700"
                        >
                            View all →
                        </Link>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {campaignsLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Spinner />
                        </div>
                    ) : campaigns ? (
                        <CampaignTable campaigns={campaigns.slice(0, 5)} />
                    ) : null}
                </CardContent>
            </Card>
        </div>
    );
}
