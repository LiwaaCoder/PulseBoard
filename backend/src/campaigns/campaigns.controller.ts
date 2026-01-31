/**
 * Campaigns Controller
 * 
 * WHY: Handles HTTP requests for campaign operations.
 * Controllers should be thin - just handle HTTP concerns and delegate to services.
 * 
 * PATTERN: RESTful routes with proper HTTP methods:
 * - GET /campaigns - List all
 * - GET /campaigns/:id - Get one
 * - POST /campaigns - Create
 * - PATCH /campaigns/:id - Partial update
 * - DELETE /campaigns/:id - Delete
 */

import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto, UpdateCampaignDto, CampaignResponseDto } from './dto';
import { FirebaseAuthGuard } from '../common/guards';
import type { AuthenticatedUser } from '../common/guards';
import { CurrentUser } from '../common/decorators';

@Controller('api/campaigns')
@UseGuards(FirebaseAuthGuard) // All routes require authentication
export class CampaignsController {
    constructor(private readonly campaignsService: CampaignsService) { }

    /**
     * Create a new campaign
     * POST /api/campaigns
     */
    @Post()
    async create(
        @CurrentUser() user: AuthenticatedUser,
        @Body() createCampaignDto: CreateCampaignDto,
    ): Promise<CampaignResponseDto> {
        return this.campaignsService.create(user.uid, createCampaignDto);
    }

    /**
     * Get all campaigns for the authenticated user
     * GET /api/campaigns
     */
    @Get()
    async findAll(
        @CurrentUser() user: AuthenticatedUser,
    ): Promise<CampaignResponseDto[]> {
        return this.campaignsService.findAllByUser(user.uid);
    }

    /**
     * Get a specific campaign by ID
     * GET /api/campaigns/:id
     */
    @Get(':id')
    async findOne(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') id: string,
    ): Promise<CampaignResponseDto> {
        return this.campaignsService.findOne(user.uid, id);
    }

    /**
     * Update a campaign
     * PATCH /api/campaigns/:id
     * 
     * WHY PATCH instead of PUT:
     * - PATCH allows partial updates (send only changed fields)
     * - PUT requires sending the entire resource
     * For most APIs, PATCH is more practical
     */
    @Patch(':id')
    async update(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') id: string,
        @Body() updateCampaignDto: UpdateCampaignDto,
    ): Promise<CampaignResponseDto> {
        return this.campaignsService.update(user.uid, id, updateCampaignDto);
    }

    /**
     * Delete a campaign
     * DELETE /api/campaigns/:id
     * 
     * Returns 204 No Content on success (REST convention)
     */
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') id: string,
    ): Promise<void> {
        return this.campaignsService.remove(user.uid, id);
    }
}
