import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Assignment 10: local notifications for the Expense Tracker.
//
// Every notification the app shows comes from this file. Saving an expense
// schedules one local notification (no server, no push token). Tapping it
// opens that expense in the Manage Expense screen. The listeners that handle
// the tap are in hooks/use-expense-notifications.js.

// Android 8+ groups notifications into channels. A channel's importance is
// fixed when it is created, and it has to be HIGH for the notification to
// pop up as a heads-up banner instead of appearing silently in the tray.
export const EXPENSE_CHANNEL_ID = 'expense-updates';

// How long after the save the notification fires. It's long enough to leave
// the app and see the notification arrive in the background, and short
// enough for a demo.
//
// Without an exact-alarm permission, Android 12+ treats this timer as
// inexact and can fire it many seconds late. app.json declares
// USE_EXACT_ALARM (granted automatically on Android 13+) and
// SCHEDULE_EXACT_ALARM (Android 12) so it fires on time.
export const NOTIFICATION_DELAY_SECONDS = 5;

// By default the OS hides a notification that arrives while its app is open.
// This handler makes it show as a banner in the foreground too, so the user
// gets the same confirmation either way. shouldPlaySound has to be true:
// Android posts a notification without sound as "silent" and won't show it
// as a heads-up banner, even on a HIGH importance channel.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Creates the Android channel and asks for permission. Android 13+ and iOS
// both need the user's OK before any notification is shown. Returns whether
// notifications are allowed. Never throws, so the expense screens work the
// same whether or not the user grants permission.
export async function configureNotificationsAsync() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(EXPENSE_CHANNEL_ID, {
        name: 'Expense updates',
        description: 'Confirms each expense you add or update',
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: '#3e04c3',
      });
    }

    const current = await Notifications.getPermissionsAsync();
    if (current.granted) {
      return true;
    }
    if (!current.canAskAgain) {
      return false;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch (error) {
    console.warn('Could not set up notifications:', error);
    return false;
  }
}

// Schedules the "expense saved" notification. `data.expenseId` goes with the
// notification so that tapping it can open the right expense.
export async function scheduleExpenseNotificationAsync(expense, isUpdate) {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: isUpdate ? 'Expense updated' : 'Expense added',
      body: `$${expense.amount.toFixed(2)} for "${expense.description.trim()}". Tap to review it.`,
      data: { expenseId: expense.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: NOTIFICATION_DELAY_SECONDS,
      repeats: false,
      channelId: EXPENSE_CHANNEL_ID,
    },
  });
}

// When an expense is deleted, remove its notifications: cancel any that
// haven't fired yet and dismiss any still in the tray. Otherwise tapping one
// would point at an expense that's gone.
export async function cancelExpenseNotificationsAsync(expenseId) {
  const [scheduled, presented] = await Promise.all([
    Notifications.getAllScheduledNotificationsAsync(),
    Notifications.getPresentedNotificationsAsync(),
  ]);

  await Promise.all([
    ...scheduled
      .filter((request) => request.content.data?.expenseId === expenseId)
      .map((request) =>
        Notifications.cancelScheduledNotificationAsync(request.identifier)
      ),
    ...presented
      .filter((n) => n.request.content.data?.expenseId === expenseId)
      .map((n) => Notifications.dismissNotificationAsync(n.request.identifier)),
  ]);
}
