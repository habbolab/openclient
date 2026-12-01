var ConcurrentUsersMeterElementHandler = class {
  static {
    __name(this, "ConcurrentUsersMeterElementHandler");
  }
  _image = null;
  initialize(e, t, r, a) {
    this._image = t;
    this._image.assetUri = r[1] ?? "";
    this._image.x = r.length > 2 ? Number.parseInt(r[2] ?? "0") : 0;
    this._image.y = r.length > 3 ? Number.parseInt(r[3] ?? "0") : 0;
    e.communicationManager?.addHabboConnectionMessageEvent(
      new ConcurrentUsersGoalProgressMessageEvent((s) => {
        this.onConcurrentUsersGoalProgress(s);
      }),
    );
  }
  refresh() {}
  isFloating(e) {
    return true;
  }
  onConcurrentUsersGoalProgress(e) {
    let t = e.getParser();
    if (this._image == null || t == null || t.userCountGoal <= 0) return;
    let r = (t.userCount / t.userCountGoal) * 100;
    r = Math.max(20, Math.min(100, r));
    r = Math.floor(r / 10) * 10;
    this._image.assetUri = "${image.library.url}reception/challenge_meter_" + r + ".png";
  }
};
