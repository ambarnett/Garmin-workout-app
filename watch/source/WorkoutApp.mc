using Toybox.Application as App;
using Toybox.Sensor;
using Toybox.WatchUi as Ui;

class WorkoutApp extends App.AppBase {
    var session;

    function initialize() {
        AppBase.initialize();
        session = new WorkoutSession();
        Sensor.setEnabledSensors([Sensor.SENSOR_HEARTRATE]);
    }

    function onStart(state) {
        session.start();
    }

    function onStop(state) {
        session.finish();
    }

    function getInitialView() {
        return [
            new WorkoutView(session),
            new WorkoutDelegate(session)
        ];
    }
}
