import { useContext, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';

import { ExpensesContext } from '../store/expenses-context';
import { configureNotificationsAsync } from '../util/notifications';

// Assignment 10: connects notifications to navigation.
//
// The screen that calls this hook asks for notification permission on its
// first render. After that, when the user taps an "Expense added/updated"
// notification, the hook opens that expense in the Manage Expense screen.
// It covers all three states the app can be in when the tap happens:
//   - foreground or background: the response listener below gets the tap
//   - not running: the OS starts the app, and getLastNotificationResponse()
//     returns the tap that launched it
export default function useExpenseNotifications(navigation) {
  const expensesCtx = useContext(ExpensesContext);

  // The listeners are set up once, but the expenses change, so they read the
  // current list through a ref. Without it they would only see the expenses
  // from the first render.
  const expensesRef = useRef(expensesCtx.expenses);
  expensesRef.current = expensesCtx.expenses;

  // The same tap can come in twice (from the listener and from the last
  // response), so remember which one was handled most recently.
  const handledRef = useRef(null);

  useEffect(() => {
    configureNotificationsAsync();

    function openExpenseFromResponse(response) {
      const request = response.notification.request;
      if (handledRef.current === request.identifier) {
        return;
      }
      handledRef.current = request.identifier;

      // Expenses only live in memory, so after a restart the expense may be
      // gone. If it is, the user just stays on the expense list. Opening an
      // empty edit form would be a bug.
      const expenseId = request.content.data?.expenseId;
      const exists = expensesRef.current.some((e) => e.id === expenseId);
      if (exists) {
        navigation.navigate('ManageExpense', { expenseId });
      }
    }

    // The notification arrives while the app is open. setNotificationHandler
    // (util/notifications.js) already shows it as a banner, so this listener
    // only logs it for debugging.
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        if (__DEV__) {
          console.log(
            'Notification received in foreground:',
            notification.request.content.title
          );
        }
      }
    );

    // The user tapped the notification while the app was in the foreground
    // or the background.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(
        openExpenseFromResponse
      );

    // The user tapped the notification while the app wasn't running.
    const launchResponse = Notifications.getLastNotificationResponse();
    if (launchResponse) {
      openExpenseFromResponse(launchResponse);
      Notifications.clearLastNotificationResponse();
    }

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, [navigation]);
}
