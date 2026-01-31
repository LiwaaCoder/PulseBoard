/**
 * Email Service
 * 
 * WHY: Abstraction for sending emails.
 * This is a MOCK implementation that logs emails instead of sending them.
 * 
 * TO MAKE IT REAL:
 * 1. Sign up for Resend (resend.com)
 * 2. Set RESEND_API_KEY in .env
 * 3. Uncomment the Resend integration code below
 * 
 * PATTERN: Service abstraction allows swapping implementations
 * without changing the rest of the application.
 */

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private readonly isEnabled: boolean;

    constructor(private readonly configService: ConfigService) {
        // Check if email is configured
        this.isEnabled = !!this.configService.get<string>('RESEND_API_KEY');

        if (!this.isEnabled) {
            this.logger.warn(
                'Email service is in MOCK mode. Set RESEND_API_KEY to enable real emails.',
            );
        }
    }

    /**
     * Send an email
     * In mock mode, logs the email instead of sending
     */
    async send(options: EmailOptions): Promise<boolean> {
        if (!this.isEnabled) {
            // Mock mode - just log
            this.logger.log('=== MOCK EMAIL ===');
            this.logger.log(`To: ${options.to}`);
            this.logger.log(`Subject: ${options.subject}`);
            this.logger.log(`Body: ${options.html.substring(0, 100)}...`);
            this.logger.log('==================');
            return true;
        }

        // Real implementation with Resend
        // Uncomment and configure when ready:
        /*
        try {
          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${this.configService.get('RESEND_API_KEY')}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: this.configService.get('ALERT_EMAIL_FROM') || 'alerts@pulseboard.app',
              to: options.to,
              subject: options.subject,
              html: options.html,
            }),
          });
    
          if (!response.ok) {
            throw new Error(`Resend API error: ${response.statusText}`);
          }
    
          this.logger.log(`Email sent to ${options.to}`);
          return true;
        } catch (error) {
          this.logger.error(`Failed to send email: ${error}`);
          return false;
        }
        */

        return true;
    }

    /**
     * Send a campaign alert email
     */
    async sendCampaignAlert(
        userEmail: string,
        campaignName: string,
        alertType: 'budget_warning' | 'performance_drop',
    ): Promise<boolean> {
        const subjects = {
            budget_warning: `⚠️ Budget Alert: ${campaignName}`,
            performance_drop: `📉 Performance Alert: ${campaignName}`,
        };

        const bodies = {
            budget_warning: `
        <h2>Budget Alert</h2>
        <p>Your campaign <strong>${campaignName}</strong> has used over 80% of its budget.</p>
        <p>Consider pausing the campaign or increasing the budget.</p>
        <p><a href="http://localhost:3000/dashboard/campaigns">View Campaign</a></p>
      `,
            performance_drop: `
        <h2>Performance Alert</h2>
        <p>Your campaign <strong>${campaignName}</strong> conversion rate has dropped significantly.</p>
        <p>Review your campaign settings and targeting.</p>
        <p><a href="http://localhost:3000/dashboard/campaigns">View Campaign</a></p>
      `,
        };

        return this.send({
            to: userEmail,
            subject: subjects[alertType],
            html: bodies[alertType],
        });
    }
}
