# Workout watch preview

This project contains a browser prototype and an initial Connect IQ watch-app
port of the five-line Descent Mk3i workout screen.

## Preview

From this directory, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Use the 43 mm / 51 mm controls to compare
the 390 × 390 and 454 × 454 layouts.

Use **Log set & start rest** to log the displayed goal and begin the countdown.
The countdown is 80 seconds for this demo; **Finish rest (preview)** simulates
the zero-time alert so the next-set interaction can be tried without waiting.
After rest completes, **Next set** advances the workout.

## Tests

The workout state transitions use Node's built-in test runner:

```sh
node --test
```

## Connect IQ watch app

The native project is in [`watch/`](./watch/). It starts a generic recorded
activity, enables heart-rate readings, shows activity calories when available,
and uses the Select button to log the displayed set and start rest. At rest
expiry it vibrates and waits for Select before advancing. Leaving the app saves
the recorded activity.

The set-by-set target log currently lives in app memory; it is not yet attached
to the saved FIT activity or synchronized to a phone. Heart-rate and calorie
values depend on the watch APIs and simulator data, so verify them on-device.

To compile or simulate the watch app, install Garmin's Connect IQ SDK Manager
and a compatible SDK from [Garmin's SDK page](https://developer.garmin.com/connect-iq/sdk/).
Downloading the SDK is subject to Garmin's developer agreement. The SDK and
simulator are not installed in this workspace, so the Monkey C app has not yet
been compiled or simulator-verified.
