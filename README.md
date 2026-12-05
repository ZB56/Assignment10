# Expense Tracker with Local Notifications (ACS 5413, Assignment 10)

This is the **Week 4 Expense Tracker** (Form Input Management) from the lectures,
revised to add a **local notification** with `expo-notifications`, following the
Week 8 lectures.

## What the notification does

- When you **add** or **update** an expense, the app schedules a local
  notification for 5 seconds later: *"Expense added: $12.50 for "Lunch at the
  Union". Tap to review it."*
- It appears as a heads-up banner whether the app is open (foreground), in the
  background, or closed.
- **Tapping** the notification opens that expense in the Manage Expense screen.
- **Deleting** an expense cancels its notification if it hasn't fired yet and
  removes it from the tray if it has.
- On Android 13+ the app asks for notification permission on first launch. If
  permission is denied, the app works exactly as before; it just doesn't
  schedule notifications.

## Where the code is

| File | What it does |
| --- | --- |
| `util/notifications.js` | Foreground handler (`setNotificationHandler`), the high-importance Android channel, the permission request, and the schedule and cancel helpers |
| `hooks/use-expense-notifications.js` | Asks for permission on launch, sets up the received and response listeners, and handles a tap that launched the app from closed |
| `screens/ManageExpense.js` | Schedules the notification after add or update, and cancels it on delete |
| `store/expenses-context.js` | `addExpense()` now returns the new expense's id so the notification can link to it |
| `app/(tabs)/index.tsx` | Calls the hook from the `ExpensesOverview` screen |
| `app.json` | `expo-notifications` config plugin (monochrome status bar icon, accent color, default channel) and the exact-alarm permissions, so the 5-second timer fires on time instead of being delayed by Android's inexact alarms |
| `util/date.js` | Separate fix for a bug already in the Week 4 code: dates showed one day early in US time zones, and each Update moved them back another day |

Everything else is the original Week 4 code, unchanged. The first commit in
the history is the untouched lecture code, so `git diff` against it shows
exactly what Assignment 10 changed.

## Running it

Like the Week 8 lecture code, this uses a **development build**. Expo Go dropped
part of `expo-notifications` on Android in SDK 53.

```bash
npm install
npx expo run:android   # builds the dev client, installs it on the emulator, and starts Metro
```

Tested on an Android emulator (Pixel 8, API 37) with Expo SDK 54.
