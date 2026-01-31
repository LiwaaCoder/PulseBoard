import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { CampaignsModule } from '../campaigns';

@Module({
    imports: [CampaignsModule], // Need CampaignsService for metric updates
    controllers: [EventsController],
    providers: [EventsService],
    exports: [EventsService],
})
export class EventsModule { }
