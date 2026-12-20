var SubmitCompetitionRoomElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "SubmitCompetitionRoomElementHandler");
  }
  _submittedKey = "";
  _goalCode = "";
  _isPartOf = false;
  _targetId = 0;
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._submittedKey = r[2] ?? "";
    this._goalCode = r[3] ?? "";
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new IsUserPartOfCompetitionMessageEvent((s) => {
        this.onInfo(s);
      }),
    );
  }
  refresh() {
    super.refresh();
    this.landingView.send(new GetIsUserPartOfCompetitionMessageComposer(this._goalCode));
  }
  onClick() {
    this.landingView.questEngine?.reenableRoomCompetitionWindow();
    if (this._isPartOf) {
      this.landingView.navigator?.goToPrivateRoom(this._targetId);
      this.landingView.tracking?.trackGoogle("landingView", "click_submittedroom");
    } else {
      this.landingView.send(new ForwardToASubmittableRoomMessageComposer());
      this.landingView.tracking?.trackGoogle("landingView", "click_startsubmit");
    }
  }
  onInfo(isUserPartOfCompetitionMessageEvent) {
    let parser = isUserPartOfCompetitionMessageEvent.getParser();
    this._isPartOf = parser?.isPartOf ?? false;
    this._targetId = parser?.targetId ?? 0;
    if (this._isPartOf) {
      this.window.caption = "${" + this._submittedKey + "}";
    }
  }
};
