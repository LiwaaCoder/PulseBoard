/**
 * Campaign DTOs (Data Transfer Objects)
 * 
 * WHY: Define the shape of data for API requests/responses.
 * DTOs provide:
 * 1. Type safety - TypeScript knows the shape
 * 2. Validation - class-validator decorators validate input
 * 3. Documentation - clear contract for API consumers
 * 
 * PATTERN: Separate DTOs for Create, Update, and Response.
 * This allows different validation rules for each operation.
 */

import {
    IsString,
    IsEnum,
    IsNumber,
    IsOptional,
    IsDateString,
    Min,
    MaxLength,
} from 'class-validator';

export enum CampaignStatus {
    DRAFT = 'draft',
    ACTIVE = 'active',
    PAUSED = 'paused',
    COMPLETED = 'completed',
}

export enum CampaignChannel {
    EMAIL = 'email',
    SOCIAL = 'social',
    PAID = 'paid',
    ORGANIC = 'organic',
}

/**
 * DTO for creating a new campaign
 */
export class CreateCampaignDto {
    @IsString()
    @MaxLength(100)
    name: string;

    @IsEnum(CampaignStatus)
    @IsOptional()
    status?: CampaignStatus = CampaignStatus.DRAFT;

    @IsNumber()
    @Min(0)
    budget: number; // In cents

    @IsEnum(CampaignChannel)
    channel: CampaignChannel;

    @IsDateString()
    startDate: string;

    @IsDateString()
    @IsOptional()
    endDate?: string;
}

/**
 * DTO for updating an existing campaign
 * All fields optional - partial updates allowed
 */
export class UpdateCampaignDto {
    @IsString()
    @MaxLength(100)
    @IsOptional()
    name?: string;

    @IsEnum(CampaignStatus)
    @IsOptional()
    status?: CampaignStatus;

    @IsNumber()
    @Min(0)
    @IsOptional()
    budget?: number;

    @IsEnum(CampaignChannel)
    @IsOptional()
    channel?: CampaignChannel;

    @IsDateString()
    @IsOptional()
    startDate?: string;

    @IsDateString()
    @IsOptional()
    endDate?: string;
}

/**
 * Response DTO - what we return to the client
 * Includes computed fields and timestamps
 */
export class CampaignResponseDto {
    id: string;
    userId: string;
    name: string;
    status: CampaignStatus;
    budget: number;
    spent: number;
    clicks: number;
    conversions: number;
    channel: CampaignChannel;
    startDate: string;
    endDate: string | null;
    createdAt: string;
    updatedAt: string;

    // Computed fields for convenience
    budgetRemaining: number;
    conversionRate: number;
}
