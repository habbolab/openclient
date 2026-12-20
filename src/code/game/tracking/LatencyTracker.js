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
  constructor(habboTracking) {
    this._habboTracking = habboTracking;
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
  update(averageUpdateInterval, currentTime) {
    if (this._state && currentTime - this._lastTestTime > this._testInterval) {
      this.testLatency();
    }
  }
  onPingResponse(latencyPingResponseMessageEvent) {
    if (this._pingSendTimes == null || this._latencyValues == null || this._habboTracking == null) return;
    let parser = ClassUtils.getParserAs(latencyPingResponseMessageEvent, LatencyPingResponseMessageParser);
    if (parser == null) return;
    let value = this._pingSendTimes.getValue(parser.requestId);
    if (value == null) return;
    this._pingSendTimes.remove(parser.requestId);
    let latency = getTimer() - value;
    this._latestLatency = latency;
    this._latencyValues.push(latency);
    if (this._latencyValues.length === this._reportIndex && this._reportIndex > 0) {
      let latencySum = 0;
      let filteredSum = 0;
      let filteredCount = 0;
      for (let latency of this._latencyValues) latencySum += latency;
      let averageLatency = Math.trunc(latencySum / this._latencyValues.length);
      for (let latency of this._latencyValues)
        if (latency < averageLatency * 2) {
          filteredSum += latency;
          filteredCount++;
        }
      if (filteredCount === 0) {
        this._latencyValues = [];
        return;
      }
      let filteredAverageLatency = Math.trunc(filteredSum / filteredCount);
      if (Math.abs(averageLatency - this._lastReportedLatency) > this._reportDelta || this._lastReportedLatency === 0) {
        this._lastReportedLatency = averageLatency;
        let latencyPingReportMessageComposer = new LatencyPingReportMessageComposer(
          averageLatency,
          filteredAverageLatency,
          this._latencyValues.length,
        );
        this._habboTracking.send(latencyPingReportMessageComposer);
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
