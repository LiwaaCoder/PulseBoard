/**
 * Stat Card Component for Dashboard
 */

import { Card } from '@/components/ui';
import { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: ReactNode;
    trend?: {
        value: number;
        isPositive: boolean;
    };
}

export function StatCard({ title, value, subtitle, icon, trend }: StatCardProps) {
    return (
        <Card className="p-6">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
                    {subtitle && (
                        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
                    )}
                    {trend && (
                        <div className={`mt-2 flex items-center text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                            <span>{trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
                            <span className="ml-1 text-gray-500">vs last period</span>
                        </div>
                    )}
                </div>
                {icon && (
                    <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                        {icon}
                    </div>
                )}
            </div>
        </Card>
    );
}
