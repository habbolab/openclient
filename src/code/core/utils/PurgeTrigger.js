var PurgeTrigger = class {
  static {
    __name(this, "PurgeTrigger");
  }
  static _softPurgeTriggerMegaBytes = 300;
  static _hardPurgeTriggerMegaBytes = 400;
  static _checkIntervalMs = 60 * 1e3;
  static _running = false;
  static get softPurgeTriggerMegaBytes() {
    return this._softPurgeTriggerMegaBytes;
  }
  static set softPurgeTriggerMegaBytes(softPurgeTriggerMegaBytes) {
    this._softPurgeTriggerMegaBytes = softPurgeTriggerMegaBytes;
  }
  static get hardPurgeTriggerMegaBytes() {
    return this._hardPurgeTriggerMegaBytes;
  }
  static set hardPurgeTriggerMegaBytes(hardPurgeTriggerMegaBytes) {
    this._hardPurgeTriggerMegaBytes = Math.max(hardPurgeTriggerMegaBytes, this._softPurgeTriggerMegaBytes);
  }
  static get frequencyMilliSeconds() {
    return this._checkIntervalMs;
  }
  static set frequencyMilliSeconds(checkIntervalMs) {
    this._checkIntervalMs = checkIntervalMs;
  }
  static get isRunning() {
    return this._running;
  }
  static get isMemoryDataAvailable() {
    return Player.majorVersion > 10 || (Player.majorVersion === 10 && Player.majorRevision >= 1);
  }
  static start() {
    if (!this._running) {
      if (!this.isMemoryDataAvailable) {
        this._checkIntervalMs *= 2;
        this._softPurgeTriggerMegaBytes = 0;
        this._hardPurgeTriggerMegaBytes = Number.MAX_SAFE_INTEGER;
      }
      globalThis.setTimeout(this.onInterval, this._checkIntervalMs);
      this._running = true;
    }
  }
  static stop() {
    this._running = false;
  }
  static trigger() {
    let system = System;
    if (
      (this.isMemoryDataAvailable
        ? ((system.totalMemory ?? 0) - (system.freeMemory ?? 0)) / 1024 / 1024
        : this.softPurgeTriggerMegaBytes + 1) <= this.softPurgeTriggerMegaBytes
    )
      return;
    let timer = getTimer();
    Core.purge();
    if (
      (this.isMemoryDataAvailable ? ((system.totalMemory ?? 0) - (system.freeMemory ?? 0)) / 1024 / 1024 : 0) >
      this._hardPurgeTriggerMegaBytes
    ) {
      this.forceGarbageCollection();
    }
  }
  static forceGarbageCollection() {
    System.pauseForGCIfCollectionImminent(0.25);
  }
  static onInterval = __name(() => {
    if (this._running) {
      this.trigger();
      globalThis.setTimeout(this.onInterval, this._checkIntervalMs);
    }
  }, "onInterval");
};
