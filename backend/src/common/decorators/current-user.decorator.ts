/**
 * Current User Decorator
 * 
 * WHY: Provides a clean way to access the authenticated user in controllers.
 * Instead of manually accessing request.user, we use @CurrentUser().
 * 
 * BEFORE:
 *   @Get()
 *   findAll(@Req() request: AuthenticatedRequest) {
 *     const userId = request.user.uid;
 *   }
 * 
 * AFTER:
 *   @Get()
 *   findAll(@CurrentUser() user: AuthenticatedUser) {
 *     const userId = user.uid;
 *   }
 * 
 * PATTERN: Custom parameter decorators extract specific request data.
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedUser } from '../guards/firebase-auth.guard';

export const CurrentUser = createParamDecorator(
    (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const user = request.user as AuthenticatedUser;

        // If a specific property is requested, return just that
        // Usage: @CurrentUser('uid') userId: string
        if (data) {
            return user[data];
        }

        // Otherwise return the whole user object
        // Usage: @CurrentUser() user: AuthenticatedUser
        return user;
    },
);
