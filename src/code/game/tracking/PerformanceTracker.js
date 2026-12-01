var PerformanceTracker = class PerformanceTracker {
  static {
    __name(this, "PerformanceTracker");
  }
  _counter = 0;
  _averageUpdateInterval = 0;
  _userAgent = "";
  _flashVersion = "";
  _os = "";
  _browser = "";
  _isDebugger = false;
  _garbageMonitor = null;
  _garbageCollectionCount = 0;
  _slowUpdateCount = 0;
  _lastReport = 0;
  _reportCount = 0;
  _reportedUpdateInterval = 0;
  _habboTracking;
  get flashVersion() {
    return this._flashVersion;
  }
  get averageUpdateInterval() {
    return this._averageUpdateInterval;
  }
  constructor(e) {
    this._habboTracking = e;
    this._flashVersion = Capabilities.version;
    this._os = Capabilities.os;
    this._isDebugger = Capabilities.isDebugger;
    try {
      this._userAgent = globalThis.window?.navigator.userAgent ?? "unknown";
    } catch {
      this._userAgent = "unknown";
    }
    if (this._userAgent == null || this._userAgent === "null" || this._userAgent === "undefined") {
      this._userAgent = "unknown";
    }
    this._garbageMonitor = new GarbageMonitor();
    this.updateGarbageMonitor();
    this._lastReport = getTimer();
  }
  update(e, t) {
    if (this.isGarbageMonitored && this.updateGarbageMonitor() != null) {
      this._garbageCollectionCount++;
    }
    let r = false;
    if (e > this.slowUpdateLimit) {
      this._slowUpdateCount++;
      r = true;
    } else if ((this._counter++, this._counter <= 1)) this._averageUpdateInterval = e;
    else {
      let a = Number(this._counter);
      this._averageUpdateInterval = (this._averageUpdateInterval * (a - 1)) / a + Number(e) / a;
    }
    if (t - this._lastReport > this.reportInterval * 1e3 && this._reportCount < this.reportLimit) {
      let a = System.totalMemory;
      let s = true;
      if (
        this.useDistribution &&
        this._reportCount > 0 &&
        PerformanceTracker.differenceInPercents(this._reportedUpdateInterval, this._averageUpdateInterval) <
          this.meanDevianceLimit
      ) {
        s = false;
      }
      this._lastReport = t;
      if (s || r) {
        this._reportedUpdateInterval = this._averageUpdateInterval;
        this.sendReport(t);
        this._reportCount++;
      }
    }
  }
  updateGarbageMonitor() {
    let e = this._garbageMonitor?.list;
    if (e == null || e.length === 0) {
      let t = new GarbageTester("tester");
      this._garbageMonitor?.insert(t, "tester");
      return t;
    }
    return null;
  }
  sendReport(e) {
    let t = Math.trunc(e / 1e3);
    let r = -1;
    let a = Math.trunc(System.totalMemory / 1024);
    this._habboTracking.send(
      new PerformanceLogMessageComposer(
        t,
        this._userAgent,
        this._flashVersion,
        this._os,
        this._browser,
        this._isDebugger,
        a,
        r,
        this._garbageCollectionCount,
        this._averageUpdateInterval,
        this._slowUpdateCount,
      ),
    );
    this._garbageCollectionCount = 0;
    this._averageUpdateInterval = 0;
    this._counter = 0;
    this._slowUpdateCount = 0;
  }
  static differenceInPercents(e, t) {
    if (e === t) return 0;
    let r = e;
    let a = t;
    if (t > e) {
      r = t;
      a = e;
    }
    return 100 * (1 - a / r);
  }
  get isGarbageMonitored() {
    return this._habboTracking.getBoolean("monitor.garbage.collection");
  }
  get slowUpdateLimit() {
    return this._habboTracking.getInteger("performancetest.slowupdatelimit", 1e3);
  }
  get reportInterval() {
    return this._habboTracking.getInteger("performancetest.interval", 60);
  }
  get reportLimit() {
    return this._habboTracking.getInteger("performancetest.reportlimit", 10);
  }
  get meanDevianceLimit() {
    return this._habboTracking.propertyExists("performancetest.distribution.deviancelimit.percent")
      ? Number(this._habboTracking.getProperty("performancetest.distribution.deviancelimit.percent"))
      : 10;
  }
  get useDistribution() {
    return this._habboTracking.getBoolean("performancetest.distribution.enabled");
  }
};
