var CustomTimerElementHandler = class extends AbstractTimerElementHandler {
  static {
    __name(this, "CustomTimerElementHandler");
  }
  _timeStr = "";
  initialize(landingView, windowModel, params, genericWidget) {
    super.initialize(landingView, windowModel, params, genericWidget);
    this._timeStr = params[6] ?? "";
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new SecondsUntilMessageEvent((event) => {
        this.onTime(event);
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
