using Toybox.Graphics;
using Toybox.Sensor;
using Toybox.Timer;
using Toybox.WatchUi as Ui;

class WorkoutView extends Ui.View {
    hidden var mSession;
    hidden var mTimer;

    function initialize(session) {
        View.initialize();
        mSession = session;
        mTimer = new Timer.Timer();
    }

    function onShow() {
        mTimer.start(method(:onTimer), 1000, true);
    }

    function onHide() {
        mTimer.stop();
    }

    function onUpdate(dc) {
        var width = dc.getWidth();
        var height = dc.getHeight();
        var center = width / 2;
        var sensorInfo = Sensor.getInfo();
        var heartRate = "--";
        var calories = mSession.getActiveCalories();
        var timerLabel = "ELAPSED";
        var timerValue = mSession.formatTime(mSession.getElapsedSeconds());

        dc.setColor(Graphics.COLOR_BLACK, Graphics.COLOR_BLACK);
        dc.clear();

        if (sensorInfo != null && sensorInfo.heartRate != null) {
            heartRate = sensorInfo.heartRate.toString();
        }

        if (mSession.getPhase() == PHASE_RESTING ||
            mSession.getPhase() == PHASE_REST_COMPLETE) {
            timerLabel = "REST";
            if (mSession.getPhase() == PHASE_REST_COMPLETE) {
                timerLabel = "REST DONE";
            }
            timerValue = mSession.formatTime(mSession.getRestSecondsRemaining());
        }

        drawText(dc, center, height * 13 / 100, Graphics.FONT_MEDIUM,
            heartRate + " bpm", Graphics.COLOR_WHITE);

        drawText(dc, width * 27 / 100, height * 29 / 100, Graphics.FONT_SMALL,
            timerLabel, Graphics.COLOR_LT_GRAY);
        drawText(dc, width * 27 / 100, height * 34 / 100, Graphics.FONT_NUMBER_MEDIUM,
            timerValue, Graphics.COLOR_WHITE);

        var calorieText = "-- CAL";
        if (calories != null) {
            calorieText = calories.toString() + " CAL";
        }
        drawText(dc, width * 73 / 100, height * 32 / 100, Graphics.FONT_MEDIUM,
            calorieText, Graphics.COLOR_WHITE);

        drawText(dc, center, height * 49 / 100, Graphics.FONT_MEDIUM,
            mSession.getExerciseName(), Graphics.COLOR_WHITE);

        var targetLine = mSession.getGoalWeight() + "  ·  Goal " +
            mSession.getRepGoal().toString() + " reps";
        drawText(dc, center, height * 65 / 100, Graphics.FONT_SMALL,
            targetLine, Graphics.COLOR_WHITE);

        if (mSession.getPhase() == PHASE_COMPLETE) {
            drawText(dc, center, height * 79 / 100, Graphics.FONT_MEDIUM,
                "WORKOUT COMPLETE", Graphics.COLOR_GREEN);
        } else {
            drawText(dc, center, height * 79 / 100, Graphics.FONT_MEDIUM,
                "SET " + mSession.getSetNumber().toString() + " OF " +
                    mSession.getSetCount().toString(),
                Graphics.COLOR_GREEN);
        }
    }

    hidden function drawText(dc, x, y, font, text, color) {
        dc.setColor(color, Graphics.COLOR_BLACK);
        dc.drawText(x, y, font, text, Graphics.TEXT_JUSTIFY_CENTER);
    }

    hidden function onTimer() {
        mSession.tick();
        Ui.requestUpdate();
    }
}
