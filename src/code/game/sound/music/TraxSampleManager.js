var TraxSampleManager = class TraxSampleManager {
  constructor(soundManager, loadErrorCallback) {
    this._soundManager = soundManager;
    this._loadErrorCallback = loadErrorCallback;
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
    let urlRequest = new URLRequest(t);
    let sound = new Sound();
    sound.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    sound.load(urlRequest);
    this._loadingSamples.add(sound, e);
  }
  update(e) {
    this.processLoadedSamples();
  }
  onSampleLoaded = __name((e) => {
    let target = e.target;
    if (!(target == null || this._disposed || !this._loadingSamples.hasKey(target))) {
      this.removeSampleListeners(target);
      this._loadedSamples.push(target);
    }
  }, "onSampleLoaded");
  ioErrorHandler = __name((e) => {
    let target = e.target;
    if (!(target == null || this._disposed || this._soundManager == null || !this._loadingSamples.hasKey(target))) {
      this.removeSampleListeners(target);
      this._loadingSamples.remove(target);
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
  processLoadedSample(sound) {
    let t = this._loadingSamples.remove(sound);
    if (t == null || this._traxSamples.getValue(t) != null) return;
    let byteArray = new ByteArray();
    let length = sound.length;
    sound.extract(byteArray, Math.floor(length * 44.1));
    let traxSample = new TraxSample(byteArray, t, TraxSample.SAMPLE_FREQUENCY_44KHZ, TraxSample.SAMPLE_SCALE_16BIT);
    this._traxSamples.add(t, traxSample);
  }
  processLoadedSamples() {
    if (this._loadedSamples.length === 0) return;
    let timer = getTimer();
    let t = timer;
    for (; t - timer < TraxSampleManager.SAMPLE_PROCESS_LIMIT_MS && this._loadedSamples.length > 0;) {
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
    let samplesIdsInUse = this._soundManager?.musicController?.samplesIdsInUse ?? [];
    for (let i = 0; i < this._traxSamples.length; i++) {
      let key = this._traxSamples.getKey(i) ?? -1;
      let withIndex = this._traxSamples.getWithIndex(i);
      if (withIndex != null) {
        if (withIndex.usageCount !== 0 && !samplesIdsInUse.includes(key)) {
          t.push(withIndex);
        }
        e += withIndex.length;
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
