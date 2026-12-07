using Toybox.WatchUi as Ui;

class WorkoutDelegate extends Ui.BehaviorDelegate {
    hidden var mSession;

    function initialize(session) {
        BehaviorDelegate.initialize();
        mSession = session;
    }

    function onSelect() {
        mSession.onAction();
        Ui.requestUpdate();
        return true;
    }

    function onMenu() {
        return true;
    }
}
