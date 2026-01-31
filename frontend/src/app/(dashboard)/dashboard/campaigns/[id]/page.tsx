/**
 * Campaign Detail Page
 */

'use client';

import { use } from 'react';
import Link from 'next/link';
import { useCampaign, useCampaignAnalytics, useCampaignEvents } from '@/hooks';
import { StatCard } from '@/components/dashboard';
import { Card, CardHeader, CardContent, Spinner, Button } from '@/components/ui';

export default function CampaignDetailPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = use(params);
    const { data: campaign, loading: campaignLoading } = useCampaign(id);
    const { data: analytics, loading: analyticsLoading } = useCampaignAnalytics(id);
    const { data: events, loading: eventsLoading } = useCampaignEvents(id);

    const formatCurrency = (cents: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(cents / 100);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    if (campaignLoading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[400px]">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="p-8">
                <div className="text-center py-12">
                    <p className="text-gray-500">Campaign not found</p>
                    <Link href="/dashboard/campaigns" className="text-indigo-600 hover:text-indigo-700 mt-2 inline-block">
                        ← Back to Campaigns
                    </Link>
                </div>
            </div>
        );
    }

    const statusStyles = {
        draft: 'bg-gray-100 text-gray-700',
        active: 'bg-green-100 text-green-700',
        paused: 'bg-yellow-100 text-yellow-700',
        completed: 'bg-blue-100 text-blue-700',
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <Link
                    href="/dashboard/campaigns"
                    className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block"
                >
                    ← Back to Campaigns
                </Link>
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
                            <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusStyles[campaign.status]}`}>
                                {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                            </span>
                        </div>
                        <p className="text-gray-500 mt-1">
                            {formatDate(campaign.startDate)}
                            {campaign.endDate ? ` - ${formatDate(campaign.endDate)}` : ' - Ongoing'}
                        </p>
                    </div>
                    <Link href={`/dashboard/campaigns/${id}/edit`}>
                        <Button variant="secondary">Edit Campaign</Button>
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Budget"
                    value={formatCurrency(campaign.budget)}
                    subtitle={`${formatCurrency(campaign.budgetRemaining)} remaining`}
                />
                <StatCard
                    title="Spent"
                    value={formatCurrency(campaign.spent)}
                    subtitle={`${Math.round((campaign.spent / campaign.budget) * 100)}% of budget`}
                />
                <StatCard
                    title="Clicks"
                    value={campaign.clicks.toLocaleString()}
                />
                <StatCard
                    title="Conversion Rate"
                    value={`${campaign.conversionRate.toFixed(2)}%`}
                    subtitle={`${campaign.conversions} conversions`}
                />
            </div>

            {/* Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold text-gray-900">Campaign Info</h2>
                    </CardHeader>
                    <CardContent>
                        <dl className="space-y-4">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Channel</dt>
                                <dd className="font-medium capitalize">{campaign.channel}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Created</dt>
                                <dd className="font-medium">{formatDate(campaign.createdAt)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Last Updated</dt>
                                <dd className="font-medium">{formatDate(campaign.updatedAt)}</dd>
                            </div>
                            {!analyticsLoading && analytics && (
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Total Events</dt>
                                    <dd className="font-medium">{analytics.totalEvents}</dd>
                                </div>
                            )}
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold text-gray-900">Recent Events</h2>
                    </CardHeader>
                    <CardContent>
                        {eventsLoading ? (
                            <div className="py-4 text-center">
                                <Spinner size="sm" />
                            </div>
                        ) : events && events.length > 0 ? (
                            <ul className="space-y-3">
                                {events.slice(0, 5).map((event) => (
                                    <li key={event.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">
                                                {event.type === 'click' ? '👆' :
                                                    event.type === 'conversion' ? '✅' :
                                                        event.type === 'impression' ? '👁' : '❌'}
                                            </span>
                                            <span className="capitalize text-gray-700">{event.type}</span>
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {formatDate(event.createdAt)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 text-center py-4">No events yet</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Webhook Info */}
            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">Webhook Integration</h2>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-600 mb-4">
                        Send events to this campaign using the webhook endpoint:
                    </p>
                    <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                        <pre>{`POST ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/webhooks/events
Content-Type: application/json

{
  "type": "click",  // or "conversion", "impression", "unsubscribe"
  "campaignId": "${id}",
  "source": "your-service",
  "metadata": {}
}`}</pre>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
