var ConcurrentUsersMeterElementHandler = class {
  static {
    __name(this, "ConcurrentUsersMeterElementHandler");
  }
  _image = null;
  initialize(landingView, image, r, genericWidget) {
    this._image = image;
    this._image.assetUri = r[1] ?? "";
    this._image.x = r.length > 2 ? Number.parseInt(r[2] ?? "0") : 0;
    this._image.y = r.length > 3 ? Number.parseInt(r[3] ?? "0") : 0;
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new ConcurrentUsersGoalProgressMessageEvent((s) => {
        this.onConcurrentUsersGoalProgress(s);
      }),
    );
  }
  refresh() {}
  isFloating(e) {
    return true;
  }
  onConcurrentUsersGoalProgress(concurrentUsersGoalProgressMessageEvent) {
    let parser = concurrentUsersGoalProgressMessageEvent.getParser();
    if (this._image == null || parser == null || parser.userCountGoal <= 0) return;
    let r = (parser.userCount / parser.userCountGoal) * 100;
    r = Math.max(20, Math.min(100, r));
    r = Math.floor(r / 10) * 10;
    this._image.assetUri = "${image.library.url}reception/challenge_meter_" + r + ".png";
  }
};
