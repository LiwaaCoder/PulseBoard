/**
 * Campaigns List Page
 */

'use client';

import Link from 'next/link';
import { useCampaigns } from '@/hooks';
import { CampaignTable } from '@/components/dashboard';
import { Button, Card, CardHeader, CardContent, Spinner } from '@/components/ui';
import { api } from '@/lib/api';

export default function CampaignsPage() {
    const { data: campaigns, loading, refetch } = useCampaigns();

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this campaign?')) return;

        try {
            await api.deleteCampaign(id);
            refetch();
        } catch (error) {
            console.error('Failed to delete campaign:', error);
            alert('Failed to delete campaign');
        }
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
                    <p className="text-gray-500">Manage your marketing campaigns</p>
                </div>
                <Link href="/dashboard/campaigns/new">
                    <Button>+ New Campaign</Button>
                </Link>
            </div>

            {/* Campaigns Table */}
            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">All Campaigns</h2>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Spinner />
                        </div>
                    ) : campaigns ? (
                        <CampaignTable campaigns={campaigns} onDelete={handleDelete} />
                    ) : null}
                </CardContent>
            </Card>
        </div>
    );
}
