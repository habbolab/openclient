var PerformanceLogMessageComposer = class {
  static {
    __name(this, "PerformanceLogMessageComposer");
  }
  _array;
  constructor(
    totalRunningSeconds,
    userAgent,
    flashVersion,
    operatingSystem,
    browser,
    isDebugger,
    totalMemoryKb,
    reservedValue,
    garbageCollectionCount,
    averageUpdateInterval,
    slowUpdateCount,
  ) {
    this._array = [
      totalRunningSeconds,
      userAgent,
      flashVersion,
      operatingSystem,
      browser,
      isDebugger,
      totalMemoryKb,
      reservedValue,
      garbageCollectionCount,
      averageUpdateInterval,
      slowUpdateCount,
    ];
  }
  dispose() {
    this._array = null;
  }
  getMessageArray() {
    return this._array;
  }
};
