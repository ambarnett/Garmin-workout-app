import {
  createWorkoutSession,
  finishRestForPreview,
  formatTime,
  continueAfterRest,
  logSetAndStartRest,
  tickSession
} from "./workout-session.mjs";

const elements = {
  watchFrame: document.querySelector("#watch-frame"),
  timerCaption: document.querySelector("#timer-caption"),
  timerValue: document.querySelector("#timer-value"),
  exerciseName: document.querySelector("#exercise-name"),
  goalWeight: document.querySelector("#goal-weight"),
  goalReps: document.querySelector("#goal-reps"),
  setNumber: document.querySelector("#set-number"),
  primaryAction: document.querySelector("#primary-action"),
  finishRest: document.querySelector("#finish-rest"),
  actionHint: document.querySelector("#action-hint"),
  announcement: document.querySelector("#announcement"),
  sizeOptions: document.querySelectorAll(".size-option")
};

let session = createWorkoutSession();
let announcement = "Ready. Log the planned set with one press to start rest.";

function currentExercise() {
  return session.exercises[session.exerciseIndex];
}

function render() {
  const exercise = currentExercise();
  const resting = session.phase === "resting" || session.phase === "rest-complete";

  elements.timerCaption.textContent = resting ? "REST" : "ELAPSED";
  elements.timerValue.textContent = formatTime(
    resting ? session.restSecondsRemaining : session.elapsedSeconds
  );
  elements.exerciseName.textContent = exercise.name;
  elements.goalWeight.textContent = exercise.weight || "—";
  elements.goalReps.textContent = `${exercise.reps} reps`;
  elements.setNumber.textContent = `Set ${session.setNumber} of ${exercise.sets}`;
  elements.announcement.textContent = announcement;

  if (session.phase === "working") {
    elements.primaryAction.disabled = false;
    elements.primaryAction.textContent = "Log set & start rest";
    elements.actionHint.textContent =
      "One press logs the planned set and starts the rest countdown.";
    elements.finishRest.hidden = true;
  } else if (session.phase === "resting") {
    elements.primaryAction.disabled = true;
    elements.primaryAction.textContent = "Rest countdown running";
    elements.actionHint.textContent =
      "The screen stays on this exercise until rest reaches zero.";
    elements.finishRest.hidden = false;
  } else if (session.phase === "rest-complete") {
    elements.primaryAction.disabled = false;
    elements.primaryAction.textContent = "Next set";
    elements.actionHint.textContent = "Rest is complete. Press once when you are ready.";
    elements.finishRest.hidden = true;
  } else {
    elements.primaryAction.disabled = true;
    elements.primaryAction.textContent = "Workout complete";
    elements.actionHint.textContent = "All planned sets in this preview are complete.";
    elements.finishRest.hidden = true;
  }
}

elements.primaryAction.addEventListener("click", () => {
  if (session.phase === "working") {
    const exercise = currentExercise();
    session = logSetAndStartRest(session);
    announcement =
      `Set ${session.setNumber} logged: goal ${exercise.reps} reps` +
      (exercise.weight ? ` at ${exercise.weight}` : "") +
      `. Rest countdown started for ${formatTime(exercise.restSeconds)}.`;
  } else if (session.phase === "rest-complete") {
    const previousExerciseIndex = session.exerciseIndex;
    const previousSetNumber = session.setNumber;
    session = continueAfterRest(session);
    if (session.phase === "complete") {
      announcement = "Workout complete. All planned sets are done.";
    } else if (session.exerciseIndex !== previousExerciseIndex) {
      announcement =
        `Rest ended. Next exercise: ${currentExercise().name}, set 1 of ${currentExercise().sets}.`;
    } else {
      announcement = `Rest ended. Ready for set ${previousSetNumber + 1} of ${currentExercise().sets}.`;
    }
  }
  render();
});

elements.finishRest.addEventListener("click", () => {
  session = finishRestForPreview(session);
  announcement = "Preview rest alert: rest complete. Press Next set when you are ready.";
  render();
});

elements.sizeOptions.forEach((button) => {
  button.addEventListener("click", () => {
    const size = button.dataset.size;
    elements.watchFrame.dataset.size = size;
    elements.sizeOptions.forEach((option) => {
      const selected = option === button;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
  });
});

window.setInterval(() => {
  const previousPhase = session.phase;
  session = tickSession(session);
  if (previousPhase === "resting" && session.phase === "rest-complete") {
    announcement = "Rest complete. Press Next set when you are ready.";
  }
  render();
}, 1000);

render();
