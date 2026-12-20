var LatencyPingReportMessageComposer = class {
  static {
    __name(this, "LatencyPingReportMessageComposer");
  }
  _averageLatency;
  _filteredAverageLatency;
  _latencyValueCount;
  constructor(averageLatency, filteredAverageLatency, latencyValueCount) {
    this._averageLatency = averageLatency;
    this._filteredAverageLatency = filteredAverageLatency;
    this._latencyValueCount = latencyValueCount;
  }
  getMessageArray() {
    return [this._averageLatency, this._filteredAverageLatency, this._latencyValueCount];
  }
  dispose() {}
};
