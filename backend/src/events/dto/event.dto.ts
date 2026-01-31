/**
 * Event DTOs for webhook handling
 */

import {
    IsString,
    IsEnum,
    IsOptional,
    IsObject,
} from 'class-validator';

export enum EventType {
    CLICK = 'click',
    CONVERSION = 'conversion',
    IMPRESSION = 'impression',
    UNSUBSCRIBE = 'unsubscribe',
}

/**
 * Webhook payload from external services
 * 
 * WHY flexible structure:
 * External webhooks come in different shapes.
 * We accept a standard envelope with optional metadata.
 */
export class WebhookEventDto {
    @IsEnum(EventType)
    type: EventType;

    @IsString()
    campaignId: string;

    @IsString()
    @IsOptional()
    source?: string;

    @IsObject()
    @IsOptional()
    metadata?: Record<string, unknown>;
}

export class EventResponseDto {
    id: string;
    campaignId: string;
    userId: string;
    type: EventType;
    source: string;
    metadata: Record<string, unknown>;
    createdAt: string;
}
