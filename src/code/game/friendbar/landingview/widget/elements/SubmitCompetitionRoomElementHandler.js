var SubmitCompetitionRoomElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "SubmitCompetitionRoomElementHandler");
  }
  _submittedKey = "";
  _goalCode = "";
  _isPartOf = false;
  _targetId = 0;
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
    this._submittedKey = r[2] ?? "";
    this._goalCode = r[3] ?? "";
    e.communicationManager?.addHabboConnectionMessageEvent(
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
  onInfo(e) {
    let t = e.getParser();
    this._isPartOf = t?.isPartOf ?? false;
    this._targetId = t?.targetId ?? 0;
    if (this._isPartOf) {
      this.window.caption = "${" + this._submittedKey + "}";
    }
  }
};
