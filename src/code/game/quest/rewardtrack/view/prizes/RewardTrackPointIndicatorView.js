var RewardTrackPointIndicatorView = class {
  static {
    __name(this, "RewardTrackPointIndicatorView");
  }
  _track = null;
  _requiredPoints = 0;
  _window;
  _disposed = false;
  constructor(template) {
    this._window = template.clone();
  }
  initialize(track, requiredPoints) {
    this._track = track;
    this._requiredPoints = requiredPoints;
    this.pointsText.text = String(requiredPoints);
    this.refreshAvailability();
  }
  refreshAvailability() {
    if (this._track !== null) {
      this.availableIcon.assetUri =
        this._track.points >= this._requiredPoints ? "reward_track_available_icon" : "reward_track_not_available_icon";
    }
  }
  clear() {
    this._track = null;
    this._requiredPoints = 0;
    this._window.visible = false;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._window.parent !== null) {
        this._window.parent.removeChild(this._window);
      }
      this._window.dispose();
      this._window = null;
      this._track = null;
      this._requiredPoints = 0;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get availableIcon() {
    return this._window.findChildByName("available_icon");
  }
  get pointsText() {
    return this._window.findChildByName("points_txt");
  }
};
