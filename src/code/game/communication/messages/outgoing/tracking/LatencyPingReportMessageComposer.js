var LatencyPingReportMessageComposer = class {
  static {
    __name(this, "LatencyPingReportMessageComposer");
  }
  _averageLatency;
  _filteredAverageLatency;
  _latencyValueCount;
  constructor(e, t, r) {
    this._averageLatency = e;
    this._filteredAverageLatency = t;
    this._latencyValueCount = r;
  }
  getMessageArray() {
    return [this._averageLatency, this._filteredAverageLatency, this._latencyValueCount];
  }
  dispose() {}
};
