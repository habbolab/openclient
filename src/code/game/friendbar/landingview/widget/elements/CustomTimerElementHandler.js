var CustomTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CustomTimerElementHandler");
  }
  _timeStr = "";
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._timeStr = r[6] ?? "";
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new SecondsUntilMessageEvent((s) => {
        this.onTime(s);
      }),
    );
  }
  refresh() {
    this.landingView.send(new GetSecondsUntilMessageComposer(this._timeStr));
  }
  onTime(secondsUntilMessageEvent) {
    let parser = secondsUntilMessageEvent.getParser();
    if (parser?.timeStr === this._timeStr) {
      this.setTimer(parser.secondsUntil);
    }
  }
};
