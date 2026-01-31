/**
 * Campaign Table Component
 */

import { Campaign } from '@/lib/api';
import Link from 'next/link';

interface CampaignTableProps {
    campaigns: Campaign[];
    onDelete?: (id: string) => void;
}

export function CampaignTable({ campaigns, onDelete }: CampaignTableProps) {
    const formatCurrency = (cents: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(cents / 100);
    };

    const getStatusBadge = (status: Campaign['status']) => {
        const styles = {
            draft: 'bg-gray-100 text-gray-700',
            active: 'bg-green-100 text-green-700',
            paused: 'bg-yellow-100 text-yellow-700',
            completed: 'bg-blue-100 text-blue-700',
        };
        return (
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const getChannelIcon = (channel: Campaign['channel']) => {
        const icons = {
            email: '📧',
            social: '📱',
            paid: '💰',
            organic: '🌱',
        };
        return icons[channel];
    };

    if (campaigns.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No campaigns yet</p>
                <Link
                    href="/dashboard/campaigns/new"
                    className="mt-2 inline-block text-indigo-600 hover:text-indigo-700"
                >
                    Create your first campaign →
                </Link>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Campaign
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Channel
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Budget
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Spent
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Clicks
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Conv. Rate
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {campaigns.map((campaign) => (
                        <tr key={campaign.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-4">
                                <Link
                                    href={`/dashboard/campaigns/${campaign.id}`}
                                    className="font-medium text-gray-900 hover:text-indigo-600"
                                >
                                    {campaign.name}
                                </Link>
                            </td>
                            <td className="px-4 py-4">
                                {getStatusBadge(campaign.status)}
                            </td>
                            <td className="px-4 py-4">
                                <span className="flex items-center gap-2">
                                    {getChannelIcon(campaign.channel)}
                                    <span className="capitalize">{campaign.channel}</span>
                                </span>
                            </td>
                            <td className="px-4 py-4 text-right text-gray-600">
                                {formatCurrency(campaign.budget)}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-600">
                                {formatCurrency(campaign.spent)}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-600">
                                {campaign.clicks.toLocaleString()}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-600">
                                {campaign.conversionRate.toFixed(2)}%
                            </td>
                            <td className="px-4 py-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Link
                                        href={`/dashboard/campaigns/${campaign.id}/edit`}
                                        className="text-gray-400 hover:text-indigo-600"
                                    >
                                        Edit
                                    </Link>
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(campaign.id)}
                                            className="text-gray-400 hover:text-red-600"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
