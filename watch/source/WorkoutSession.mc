using Toybox.Activity;
using Toybox.ActivityRecording;
using Toybox.Attention;
using Toybox.Lang;
using Toybox.Timer;
using Toybox.WatchUi as Ui;

const PHASE_WORKING = 0;
const PHASE_RESTING = 1;
const PHASE_REST_COMPLETE = 2;
const PHASE_COMPLETE = 3;

class WorkoutSession {
    hidden var mExercises;
    hidden var mExerciseIndex;
    hidden var mSetNumber;
    hidden var mElapsedSeconds;
    hidden var mRestSecondsRemaining;
    hidden var mPhase;
    hidden var mLoggedSets;
    hidden var mRecording;
    hidden var mRecordingFinished;

    function initialize() {
        mExercises = [
            {
                :name => "Barbell Back Squat",
                :sets => 4,
                :reps => 8,
                :weight => "185 lb",
                :rest => 80
            },
            {
                :name => "Dumbbell Bench Press",
                :sets => 3,
                :reps => 10,
                :weight => "55 lb",
                :rest => 60
            }
        ];
        mExerciseIndex = 0;
        mSetNumber = 1;
        mElapsedSeconds = 0;
        mRestSecondsRemaining = 0;
        mPhase = PHASE_WORKING;
        mLoggedSets = [];
        mRecording = ActivityRecording.createSession({
            :sport => ActivityRecording.SPORT_GENERIC,
            :name => "Strength Workout"
        });
        mRecordingFinished = false;
    }

    function start() {
        if (!mRecordingFinished) {
            mRecording.start();
        }
    }

    function finish() {
        if (!mRecordingFinished) {
            mRecording.stop();
            mRecording.save();
            mRecordingFinished = true;
        }
    }

    function getExercise() {
        return mExercises[mExerciseIndex];
    }

    function getExerciseName() {
        return getExercise()[:name];
    }

    function getSetNumber() {
        return mSetNumber;
    }

    function getSetCount() {
        return getExercise()[:sets];
    }

    function getRepGoal() {
        return getExercise()[:reps];
    }

    function getGoalWeight() {
        return getExercise()[:weight];
    }

    function getElapsedSeconds() {
        return mElapsedSeconds;
    }

    function getRestSecondsRemaining() {
        return mRestSecondsRemaining;
    }

    function getPhase() {
        return mPhase;
    }

    function getLoggedSets() {
        return mLoggedSets;
    }

    function getActiveCalories() {
        var info = Activity.getActivityInfo();
        if (info != null && info.calories != null) {
            return info.calories;
        }
        return null;
    }

    function tick() {
        if (mPhase == PHASE_COMPLETE) {
            return;
        }

        mElapsedSeconds++;
        if (mPhase == PHASE_RESTING) {
            if (mRestSecondsRemaining > 0) {
                mRestSecondsRemaining--;
            }
            if (mRestSecondsRemaining == 0) {
                mPhase = PHASE_REST_COMPLETE;
                Attention.vibrate([
                    new Attention.VibeProfile(100, 700),
                    new Attention.VibeProfile(0, 250),
                    new Attention.VibeProfile(100, 700)
                ]);
            }
        }
    }

    function onAction() {
        if (mPhase == PHASE_WORKING) {
            mLoggedSets.add({
                :exercise => getExercise()[:name],
                :set => mSetNumber,
                :reps => getExercise()[:reps],
                :weight => getExercise()[:weight]
            });
            mRestSecondsRemaining = getExercise()[:rest];
            mPhase = PHASE_RESTING;
        } else if (mPhase == PHASE_REST_COMPLETE) {
            advance();
        }
    }

    hidden function advance() {
        if (mSetNumber < getExercise()[:sets]) {
            mSetNumber++;
            mPhase = PHASE_WORKING;
            return;
        }

        var nextExerciseIndex = mExerciseIndex + 1;
        if (nextExerciseIndex >= mExercises.size()) {
            mPhase = PHASE_COMPLETE;
            finish();
            return;
        }

        mExerciseIndex = nextExerciseIndex;
        mSetNumber = 1;
        mPhase = PHASE_WORKING;
    }

    function formatTime(totalSeconds) {
        var minutes = totalSeconds / 60;
        var seconds = totalSeconds % 60;
        return Lang.format("$1$:$2$", [
            minutes,
            seconds.format("%02d")
        ]);
    }
}
