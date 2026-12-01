var LatencyTracker = class {
  static {
    __name(this, "LatencyTracker");
  }
  _state = false;
  _pingRequestId = 0;
  _testInterval = 0;
  _reportIndex = 0;
  _reportDelta = 0;
  _lastTestTime = 0;
  _lastReportedLatency = 0;
  _latestLatency = -1;
  _latencyValues = null;
  _pingSendTimes = null;
  _habboTracking;
  constructor(e) {
    this._habboTracking = e;
  }
  get disposed() {
    return this._habboTracking == null;
  }
  get latestLatency() {
    return this._latestLatency;
  }
  dispose() {
    if (!this.disposed) {
      this._state = false;
      this._pingSendTimes?.dispose();
      this._pingSendTimes = null;
      this._latencyValues = null;
      this._habboTracking = null;
    }
  }
  init() {
    if (this._habboTracking != null) {
      this._testInterval = this._habboTracking.getInteger("latencytest.interval", 2e4);
      this._reportIndex = this._habboTracking.getInteger("latencytest.report.index", 100);
      this._reportDelta = this._habboTracking.getInteger("latencytest.report.delta", 3);
      !(this._testInterval < 1) &&
        ((this._pingSendTimes = new HabboMap()), (this._latencyValues = []), (this._state = true));
    }
  }
  update(e, t) {
    if (this._state && t - this._lastTestTime > this._testInterval) {
      this.testLatency();
    }
  }
  onPingResponse(e) {
    if (this._pingSendTimes == null || this._latencyValues == null || this._habboTracking == null) return;
    let t = ClassUtils.getParserAs(e, LatencyPingResponseMessageParser);
    if (t == null) return;
    let r = this._pingSendTimes.getValue(t.requestId);
    if (r == null) return;
    this._pingSendTimes.remove(t.requestId);
    let a = getTimer() - r;
    this._latestLatency = a;
    this._latencyValues.push(a);
    if (this._latencyValues.length === this._reportIndex && this._reportIndex > 0) {
      let s = 0;
      let o = 0;
      let d = 0;
      for (let l of this._latencyValues) s += l;
      let c = Math.trunc(s / this._latencyValues.length);
      for (let l of this._latencyValues)
        if (l < c * 2) {
          o += l;
          d++;
        }
      if (d === 0) {
        this._latencyValues = [];
        return;
      }
      let f = Math.trunc(o / d);
      if (Math.abs(c - this._lastReportedLatency) > this._reportDelta || this._lastReportedLatency === 0) {
        this._lastReportedLatency = c;
        let l = new LatencyPingReportMessageComposer(c, f, this._latencyValues.length);
        this._habboTracking.send(l);
      }
      this._latencyValues = [];
    }
  }
  testLatency() {
    if (!(this._pingSendTimes == null || this._habboTracking == null)) {
      this._lastTestTime = getTimer();
      this._pingSendTimes.add(this._pingRequestId, this._lastTestTime);
      this._habboTracking.send(new LatencyPingRequestMessageComposer(this._pingRequestId));
      this._pingRequestId++;
    }
  }
};
