var CustomTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CustomTimerElementHandler");
  }
  _timeStr = "";
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
    this._timeStr = r[6] ?? "";
    e.communicationManager?.addHabboConnectionMessageEvent(
      new SecondsUntilMessageEvent((s) => {
        this.onTime(s);
      }),
    );
  }
  refresh() {
    this.landingView.send(new GetSecondsUntilMessageComposer(this._timeStr));
  }
  onTime(e) {
    let t = e.getParser();
    if (t?.timeStr === this._timeStr) {
      this.setTimer(t.secondsUntil);
    }
  }
};
