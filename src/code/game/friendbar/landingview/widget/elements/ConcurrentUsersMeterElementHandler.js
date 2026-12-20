var ConcurrentUsersMeterElementHandler = class {
  static {
    __name(this, "ConcurrentUsersMeterElementHandler");
  }
  _image = null;
  initialize(landingView, image, params, genericWidget) {
    this._image = image;
    this._image.assetUri = params[1] ?? "";
    this._image.x = params.length > 2 ? Number.parseInt(params[2] ?? "0") : 0;
    this._image.y = params.length > 3 ? Number.parseInt(params[3] ?? "0") : 0;
    landingView.communicationManager?.addHabboConnectionMessageEvent(
      new ConcurrentUsersGoalProgressMessageEvent((event) => {
        this.onConcurrentUsersGoalProgress(event);
      }),
    );
  }
  refresh() {}
  isFloating(isWideSlot) {
    return true;
  }
  onConcurrentUsersGoalProgress(concurrentUsersGoalProgressMessageEvent) {
    let parser = concurrentUsersGoalProgressMessageEvent.getParser();
    if (this._image == null || parser == null || parser.userCountGoal <= 0) return;
    let percent = (parser.userCount / parser.userCountGoal) * 100;
    percent = Math.max(20, Math.min(100, percent));
    percent = Math.floor(percent / 10) * 10;
    this._image.assetUri = "${image.library.url}reception/challenge_meter_" + percent + ".png";
  }
};
