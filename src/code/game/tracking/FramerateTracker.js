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
  constructor(habboTracking) {
    this._habboTracking = habboTracking;
  }
  trackUpdate(averageUpdateInterval, lastReport) {
    this._renderedFrameCount++;
    if (this._renderedFrameCount === 1) {
      this._averageUpdateInterval = averageUpdateInterval;
      this._lastReport = lastReport;
    } else {
      let frameCount = Number(this._renderedFrameCount);
      this._averageUpdateInterval =
        (this._averageUpdateInterval * (frameCount - 1)) / frameCount + Number(averageUpdateInterval) / frameCount;
    }
    if (
      lastReport - this._lastReport >=
      this._habboTracking.getInteger("tracking.framerate.reportInterval.seconds", 300) * 1e3
    ) {
      this._renderedFrameCount = 0;
      if (this._reportedEventCount < this._habboTracking.getInteger("tracking.framerate.maximumEvents", 5)) {
        this._habboTracking.trackGoogle("performance", "averageFramerate", this.frameRate);
        this._reportedEventCount++;
        this._lastReport = lastReport;
      }
    }
  }
};
