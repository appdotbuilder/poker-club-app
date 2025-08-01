
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { pushNotificationsTable } from '../db/schema';
import { type SendPushNotificationInput } from '../schema';
import { sendPushNotification } from '../handlers/send_push_notification';
import { eq } from 'drizzle-orm';

// Test inputs
const testInputToPlayers: SendPushNotificationInput = {
  title: 'Tournament Alert',
  message: 'New tournament registration is now open!',
  target_role: 'player'
};

const testInputToAll: SendPushNotificationInput = {
  title: 'System Maintenance',
  message: 'Scheduled maintenance tonight at 2 AM',
  target_role: null
};

const testInputToAdmins: SendPushNotificationInput = {
  title: 'Admin Alert',
  message: 'New user registration requires approval',
  target_role: 'admin'
};

describe('sendPushNotification', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should send notification to players', async () => {
    const result = await sendPushNotification(testInputToPlayers);

    // Basic field validation
    expect(result.title).toEqual('Tournament Alert');
    expect(result.message).toEqual('New tournament registration is now open!');
    expect(result.target_role).toEqual('player');
    expect(result.id).toBeDefined();
    expect(result.sent_at).toBeInstanceOf(Date);
  });

  it('should send notification to all users', async () => {
    const result = await sendPushNotification(testInputToAll);

    // Basic field validation
    expect(result.title).toEqual('System Maintenance');
    expect(result.message).toEqual('Scheduled maintenance tonight at 2 AM');
    expect(result.target_role).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.sent_at).toBeInstanceOf(Date);
  });

  it('should send notification to admins', async () => {
    const result = await sendPushNotification(testInputToAdmins);

    // Basic field validation
    expect(result.title).toEqual('Admin Alert');
    expect(result.message).toEqual('New user registration requires approval');
    expect(result.target_role).toEqual('admin');
    expect(result.id).toBeDefined();
    expect(result.sent_at).toBeInstanceOf(Date);
  });

  it('should save notification to database', async () => {
    const result = await sendPushNotification(testInputToPlayers);

    // Query using proper drizzle syntax
    const notifications = await db.select()
      .from(pushNotificationsTable)
      .where(eq(pushNotificationsTable.id, result.id))
      .execute();

    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toEqual('Tournament Alert');
    expect(notifications[0].message).toEqual('New tournament registration is now open!');
    expect(notifications[0].target_role).toEqual('player');
    expect(notifications[0].sent_at).toBeInstanceOf(Date);
  });

  it('should handle multiple notifications correctly', async () => {
    // Send multiple notifications
    const result1 = await sendPushNotification(testInputToPlayers);
    const result2 = await sendPushNotification(testInputToAll);
    const result3 = await sendPushNotification(testInputToAdmins);

    // Query all notifications
    const notifications = await db.select()
      .from(pushNotificationsTable)
      .execute();

    expect(notifications).toHaveLength(3);
    expect(notifications.some(n => n.target_role === 'player')).toBe(true);
    expect(notifications.some(n => n.target_role === null)).toBe(true);
    expect(notifications.some(n => n.target_role === 'admin')).toBe(true);

    // Verify IDs are unique
    const ids = notifications.map(n => n.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toEqual(3);
  });
});
