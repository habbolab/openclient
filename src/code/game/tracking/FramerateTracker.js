var FramerateTracker = class {
  static {
    __name(this, "FramerateTracker");
  }
  _lastReport = 0;
  _renderedFrameCount = 0;
  _averageUpdateInterval = 0;
  _reportedEventCount = 0;
  _habboTracking;
  get frameRate() {
    return Math.round(1e3 / this._averageUpdateInterval);
  }
  constructor(e) {
    this._habboTracking = e;
  }
  trackUpdate(e, t) {
    this._renderedFrameCount++;
    if (this._renderedFrameCount === 1) {
      this._averageUpdateInterval = e;
      this._lastReport = t;
    } else {
      let r = Number(this._renderedFrameCount);
      this._averageUpdateInterval = (this._averageUpdateInterval * (r - 1)) / r + Number(e) / r;
    }
    if (
      t - this._lastReport >=
      this._habboTracking.getInteger("tracking.framerate.reportInterval.seconds", 300) * 1e3
    ) {
      this._renderedFrameCount = 0;
      if (this._reportedEventCount < this._habboTracking.getInteger("tracking.framerate.maximumEvents", 5)) {
        this._habboTracking.trackGoogle("performance", "averageFramerate", this.frameRate);
        this._reportedEventCount++;
        this._lastReport = t;
      }
    }
  }
};
