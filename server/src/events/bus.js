import { EventEmitter } from 'node:events';
import logger from '../utils/logger.js';

/**
 * Modules announce what happened here instead of calling each other. Notifications
 * and, later, the AI matcher subscribe to these names.
 */
export const EVENTS = Object.freeze({
  ITEM_CREATED: 'item.created',
  ITEM_UPDATED: 'item.updated',
  ITEM_RETURNED: 'item.returned',
  ITEM_EMBEDDED: 'item.embedded',
  CLAIM_FILED: 'claim.filed',
  CLAIM_APPROVED: 'claim.approved',
  CLAIM_REJECTED: 'claim.rejected',
  MESSAGE_SENT: 'message.sent',
  USER_REGISTERED: 'user.registered',
  USER_VERIFIED: 'user.verified',
  ITEM_MODERATED: 'item.moderated',
});

class EventBus extends EventEmitter {
  publish(event, payload) {
    logger.debug(`event: ${event}`);
    this.emit(event, payload);
  }

  subscribe(event, handler) {
    // A throwing subscriber must never take down the request that published.
    this.on(event, async (payload) => {
      try {
        await handler(payload);
      } catch (error) {
        logger.error(`handler for "${event}" failed:`, error.message);
      }
    });
    return this;
  }
}

export const bus = new EventBus();
bus.setMaxListeners(30);

export default bus;
