export const demoWorkout = [
  {
    name: "Barbell Back Squat",
    sets: 4,
    reps: 8,
    weight: "185 lb",
    restSeconds: 80
  },
  {
    name: "Dumbbell Bench Press",
    sets: 3,
    reps: 10,
    weight: "55 lb",
    restSeconds: 60
  }
];

export function createWorkoutSession(
  exercises = demoWorkout,
  { exerciseIndex = 0, setNumber = 2, elapsedSeconds = 754 } = {}
) {
  if (!Array.isArray(exercises) || exercises.length === 0) {
    throw new TypeError("A workout session needs at least one exercise.");
  }

  const exercise = exercises[exerciseIndex];
  if (!exercise || !Number.isInteger(setNumber) || setNumber < 1 || setNumber > exercise.sets) {
    throw new RangeError("The starting exercise and set must be in the workout.");
  }

  if (!Number.isInteger(elapsedSeconds) || elapsedSeconds < 0) {
    throw new RangeError("Elapsed workout time must be a non-negative number of seconds.");
  }

  return {
    exercises: exercises.map((item) => ({ ...item })),
    exerciseIndex,
    setNumber,
    elapsedSeconds,
    restSecondsRemaining: 0,
    completedSets: setNumber - 1,
    phase: "working"
  };
}

export function logSetAndStartRest(session) {
  if (session.phase !== "working") {
    throw new Error("A set can only be logged while the workout is in progress.");
  }

  const exercise = session.exercises[session.exerciseIndex];
  return {
    ...session,
    completedSets: session.completedSets + 1,
    restSecondsRemaining: exercise.restSeconds,
    phase: "resting"
  };
}

export function tickSession(session) {
  if (session.phase === "complete") {
    return session;
  }

  const elapsedSeconds = session.elapsedSeconds + 1;
  if (session.phase !== "resting") {
    return { ...session, elapsedSeconds };
  }

  const restSecondsRemaining = Math.max(0, session.restSecondsRemaining - 1);
  return {
    ...session,
    elapsedSeconds,
    restSecondsRemaining,
    phase: restSecondsRemaining === 0 ? "rest-complete" : "resting"
  };
}

export function finishRestForPreview(session) {
  if (session.phase !== "resting") {
    throw new Error("The preview rest shortcut is only available during a rest countdown.");
  }

  return { ...session, restSecondsRemaining: 0, phase: "rest-complete" };
}

export function continueAfterRest(session) {
  if (session.phase !== "rest-complete") {
    throw new Error("The next set can only start after the rest countdown completes.");
  }

  const exercise = session.exercises[session.exerciseIndex];
  if (session.setNumber < exercise.sets) {
    return {
      ...session,
      setNumber: session.setNumber + 1,
      restSecondsRemaining: 0,
      phase: "working"
    };
  }

  const nextExerciseIndex = session.exerciseIndex + 1;
  if (nextExerciseIndex >= session.exercises.length) {
    return { ...session, restSecondsRemaining: 0, phase: "complete" };
  }

  return {
    ...session,
    exerciseIndex: nextExerciseIndex,
    setNumber: 1,
    restSecondsRemaining: 0,
    phase: "working"
  };
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
