/**
 * Notification service for Expo Notifications
 */
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  /**
   * Request notification permissions
   */
  async requestPermissions() {
    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.warn("Failed to get push token for push notification!");
        return null;
      }

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7F",
        });
      }

      return true;
    }
    return false;
  },

  /**
   * Schedule a local notification
   */
  async scheduleNotification(title, body, seconds = 5) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          badge: 1,
        },
        trigger: { seconds },
      });
    } catch (error) {
      console.error("Failed to schedule notification:", error);
    }
  },

  /**
   * Cancel all notifications
   */
  async cancelAll() {
    await Notifications.dismissAllNotificationsAsync();
  },

  /**
   * Listen for notification responses
   */
  onNotificationResponse(callback) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  },
};

export default notificationService;
