var TraxSampleManager = class TraxSampleManager {
  constructor(e, t) {
    this._soundManager = e;
    this._loadErrorCallback = t;
    if (this._soundManager?.getBoolean("trax.player.sample.memory.purge.enabled")) {
      this._memoryPurgeEnabled = true;
    }
  }
  static {
    __name(this, "TraxSampleManager");
  }
  static SAMPLE_PROCESS_LIMIT_MS = 60;
  static SAMPLE_LENGTH_MEMORY_LIMIT = 25165823;
  static SAMPLE_LENGTH_PURGE_TO = 16777215;
  _loadingSamples = new HabboMap();
  _loadedSamples = [];
  _traxSamples = new HabboMap();
  _memoryPurgeEnabled = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      for (let e of this._loadingSamples.getKeys()) this.removeSampleListeners(e);
      this._traxSamples.dispose();
      this._loadingSamples.dispose();
      this._loadedSamples = [];
      this._soundManager = null;
    }
  }
  get traxSamples() {
    return this._traxSamples;
  }
  loadSample(e) {
    if (this._soundManager == null) return;
    let t = this._soundManager.getProperty("flash.dynamic.download.url");
    t += this._soundManager.getProperty("flash.dynamic.download.samples.template");
    t = t.replace(/%typeid%/, e.toString());
    let r = new URLRequest(t);
    let a = new Sound();
    a.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    a.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    a.load(r);
    this._loadingSamples.add(a, e);
  }
  update(e) {
    this.processLoadedSamples();
  }
  onSampleLoaded = __name((e) => {
    let t = e.target;
    if (!(t == null || this._disposed || !this._loadingSamples.hasKey(t))) {
      this.removeSampleListeners(t);
      this._loadedSamples.push(t);
    }
  }, "onSampleLoaded");
  ioErrorHandler = __name((e) => {
    let t = e.target;
    if (!(t == null || this._disposed || this._soundManager == null || !this._loadingSamples.hasKey(t))) {
      this.removeSampleListeners(t);
      this._loadingSamples.remove(t);
      this._soundManager.events.dispatchEvent?.(
        new TraxSongLoadEvent(TraxSongLoadEvent.TRAX_LOAD_FAILED, this._soundManager.loadingSongId),
      );
      this._loadErrorCallback();
    }
  }, "ioErrorHandler");
  removeSampleListeners(e) {
    e.removeEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    e.removeEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
  }
  processLoadedSample(e) {
    let t = this._loadingSamples.remove(e);
    if (t == null || this._traxSamples.getValue(t) != null) return;
    let r = new ByteArray();
    let a = e.length;
    e.extract(r, Math.floor(a * 44.1));
    let s = new TraxSample(r, t, TraxSample.SAMPLE_FREQUENCY_44KHZ, TraxSample.SAMPLE_SCALE_16BIT);
    this._traxSamples.add(t, s);
  }
  processLoadedSamples() {
    if (this._loadedSamples.length === 0) return;
    let e = getTimer();
    let t = e;
    for (; t - e < TraxSampleManager.SAMPLE_PROCESS_LIMIT_MS && this._loadedSamples.length > 0;) {
      let r = this._loadedSamples.splice(0, 1)[0];
      if (r != null) {
        this.processLoadedSample(r);
      }
      t = getTimer();
    }
    if (this._loadingSamples.length === 0 && (this._soundManager?.loadingSongId ?? -1) !== -1) {
      this._soundManager?.events.dispatchEvent?.(
        new TraxSongLoadEvent(TraxSongLoadEvent.TRAX_LOAD_COMPLETE, this._soundManager.loadingSongId),
      );
      if (this._memoryPurgeEnabled) {
        this.processSampleMemoryUsage();
      }
    }
  }
  processSampleMemoryUsage() {
    let e = 0;
    let t = [];
    let r = this._soundManager?.musicController?.samplesIdsInUse ?? [];
    for (let a = 0; a < this._traxSamples.length; a++) {
      let s = this._traxSamples.getKey(a) ?? -1;
      let o = this._traxSamples.getWithIndex(a);
      if (o != null) {
        if (o.usageCount !== 0 && !r.includes(s)) {
          t.push(o);
        }
        e += o.length;
      }
    }
    if (e > TraxSampleManager.SAMPLE_LENGTH_MEMORY_LIMIT) {
      let a = [];
      t.sort(this.orderUsageAndTimeStamp);
      let s = 0;
      let o = 0;
      for (; s < e - TraxSampleManager.SAMPLE_LENGTH_PURGE_TO && o < t.length;) {
        let d = t[o++];
        s += d.length;
        a.push(d.id);
      }
      for (let d of a) {
        this._traxSamples.getValue(d)?.dispose();
        this._traxSamples.remove(d);
      }
      this._soundManager?.musicController?.samplesUnloaded(a);
    }
  }
  orderUsageAndTimeStamp = __name(
    (e, t) =>
      e.usageCount < t.usageCount
        ? -1
        : e.usageCount > t.usageCount
          ? 1
          : e.usageTimeStamp < t.usageTimeStamp
            ? -1
            : e.usageTimeStamp > t.usageTimeStamp
              ? 1
              : 0,
    "orderUsageAndTimeStamp",
  );
};
