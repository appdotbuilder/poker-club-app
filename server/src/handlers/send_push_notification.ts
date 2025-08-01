
import { db } from '../db';
import { pushNotificationsTable } from '../db/schema';
import { type SendPushNotificationInput, type PushNotification } from '../schema';

export const sendPushNotification = async (input: SendPushNotificationInput): Promise<PushNotification> => {
  try {
    // Insert push notification record
    const result = await db.insert(pushNotificationsTable)
      .values({
        title: input.title,
        message: input.message,
        target_role: input.target_role
      })
      .returning()
      .execute();

    const notification = result[0];
    return notification;
  } catch (error) {
    console.error('Push notification send failed:', error);
    throw error;
  }
};
