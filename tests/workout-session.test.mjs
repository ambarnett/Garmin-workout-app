import test from "node:test";
import assert from "node:assert/strict";

import {
  continueAfterRest,
  createWorkoutSession,
  demoWorkout,
  finishRestForPreview,
  formatTime,
  logSetAndStartRest,
  tickSession
} from "../src/workout-session.mjs";

test("logging a set starts its planned rest and records the set once", () => {
  const initial = createWorkoutSession();
  const resting = logSetAndStartRest(initial);

  assert.equal(resting.phase, "resting");
  assert.equal(resting.restSecondsRemaining, 80);
  assert.equal(resting.completedSets, initial.completedSets + 1);
  assert.equal(resting.setNumber, initial.setNumber);
  assert.throws(() => logSetAndStartRest(resting), /only be logged while/);
});

test("rest ticks down while workout time advances, then waits for a press", () => {
  const initial = createWorkoutSession(demoWorkout, { setNumber: 1, elapsedSeconds: 0 });
  const resting = logSetAndStartRest(initial);
  const oneSecondLater = tickSession(resting);
  const atZero = {
    ...oneSecondLater,
    restSecondsRemaining: 1
  };
  const completedRest = tickSession(atZero);

  assert.equal(oneSecondLater.restSecondsRemaining, 79);
  assert.equal(oneSecondLater.elapsedSeconds, 1);
  assert.equal(completedRest.phase, "rest-complete");
  assert.equal(completedRest.restSecondsRemaining, 0);
  assert.equal(completedRest.setNumber, 1);
  assert.throws(() => continueAfterRest(resting), /only start after the rest/);
});

test("continuing after rest advances the set, then the next exercise", () => {
  const lastSquatSet = createWorkoutSession(demoWorkout, { setNumber: 4 });
  const squatRestComplete = finishRestForPreview(logSetAndStartRest(lastSquatSet));
  const nextExercise = continueAfterRest(squatRestComplete);

  assert.equal(nextExercise.exerciseIndex, 1);
  assert.equal(nextExercise.setNumber, 1);
  assert.equal(nextExercise.phase, "working");
  assert.equal(nextExercise.restSecondsRemaining, 0);
});

test("finishing the last planned set completes the workout", () => {
  const lastExercise = createWorkoutSession(demoWorkout, {
    exerciseIndex: 1,
    setNumber: 3
  });
  const completedRest = finishRestForPreview(logSetAndStartRest(lastExercise));
  const complete = continueAfterRest(completedRest);

  assert.equal(complete.phase, "complete");
  assert.equal(tickSession(complete), complete);
});

test("time formatting keeps zero padding and handles minutes beyond an hour", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(80), "01:20");
  assert.equal(formatTime(3661), "61:01");
});

test("session creation rejects invalid workout positions and elapsed time", () => {
  assert.throws(() => createWorkoutSession([]), /at least one exercise/);
  assert.throws(() => createWorkoutSession(demoWorkout, { setNumber: 5 }), /must be in the workout/);
  assert.throws(() => createWorkoutSession(demoWorkout, { elapsedSeconds: -1 }), /non-negative/);
});
