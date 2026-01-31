/**
 * New Campaign Page
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, CreateCampaignInput } from '@/lib/api';
import { Button, Input, Select, Card, CardHeader, CardContent } from '@/components/ui';

export default function NewCampaignPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState<CreateCampaignInput>({
        name: '',
        status: 'draft',
        budget: 0,
        channel: 'email',
        startDate: new Date().toISOString().split('T')[0],
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Convert budget to cents
            const data = {
                ...formData,
                budget: Math.round(formData.budget * 100),
            };

            await api.createCampaign(data);
            router.push('/dashboard/campaigns');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create campaign');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-2xl">
            {/* Header */}
            <div className="mb-8">
                <Link
                    href="/dashboard/campaigns"
                    className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block"
                >
                    ← Back to Campaigns
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Create Campaign</h1>
                <p className="text-gray-500">Set up a new marketing campaign</p>
            </div>

            <Card>
                <CardHeader>
                    <h2 className="text-lg font-semibold text-gray-900">Campaign Details</h2>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                {error}
                            </div>
                        )}

                        <Input
                            label="Campaign Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Summer Sale 2024"
                            required
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Select
                                label="Status"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as CreateCampaignInput['status'] })}
                                options={[
                                    { value: 'draft', label: 'Draft' },
                                    { value: 'active', label: 'Active' },
                                    { value: 'paused', label: 'Paused' },
                                ]}
                            />

                            <Select
                                label="Channel"
                                value={formData.channel}
                                onChange={(e) => setFormData({ ...formData, channel: e.target.value as CreateCampaignInput['channel'] })}
                                options={[
                                    { value: 'email', label: '📧 Email' },
                                    { value: 'social', label: '📱 Social' },
                                    { value: 'paid', label: '💰 Paid Ads' },
                                    { value: 'organic', label: '🌱 Organic' },
                                ]}
                            />
                        </div>

                        <Input
                            label="Budget (USD)"
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.budget}
                            onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
                            placeholder="1000.00"
                            required
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Start Date"
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                required
                            />

                            <Input
                                label="End Date (Optional)"
                                type="date"
                                value={formData.endDate || ''}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value || undefined })}
                            />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button type="submit" loading={loading}>
                                Create Campaign
                            </Button>
                            <Link href="/dashboard/campaigns">
                                <Button type="button" variant="secondary">
                                    Cancel
                                </Button>
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
