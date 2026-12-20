var ToolbarClickTracker = class {
  static {
    __name(this, "ToolbarClickTracker");
  }
  _tracking;
  _trackedClickCount = 0;
  constructor(tracking) {
    this._tracking = tracking;
  }
  track(iconName) {
    if (this._tracking.getBoolean("toolbar.tracking.enabled")) {
      this._trackedClickCount++;
      if (this._trackedClickCount <= this._tracking.getInteger("toolbar.tracking.max.events", 100)) {
        this._tracking.trackGoogle("toolbar", iconName);
      }
    }
  }
};
