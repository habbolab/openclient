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
      for (let sound of this._loadingSamples.getKeys()) this.removeSampleListeners(sound);
      this._traxSamples.dispose();
      this._loadingSamples.dispose();
      this._loadedSamples = [];
      this._soundManager = null;
    }
  }
  get traxSamples() {
    return this._traxSamples;
  }
  loadSample(sampleId) {
    if (this._soundManager == null) return;
    let url = this._soundManager.getProperty("flash.dynamic.download.url");
    url += this._soundManager.getProperty("flash.dynamic.download.samples.template");
    url = url.replace(/%typeid%/, sampleId.toString());
    let urlRequest = new URLRequest(url);
    let sound = new Sound();
    sound.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    sound.load(urlRequest);
    this._loadingSamples.add(sound, sampleId);
  }
  update(elapsedTime) {
    this.processLoadedSamples();
  }
  onSampleLoaded = __name((event) => {
    let target = event.target;
    if (!(target == null || this._disposed || !this._loadingSamples.hasKey(target))) {
      this.removeSampleListeners(target);
      this._loadedSamples.push(target);
    }
  }, "onSampleLoaded");
  ioErrorHandler = __name((event) => {
    let target = event.target;
    if (!(target == null || this._disposed || this._soundManager == null || !this._loadingSamples.hasKey(target))) {
      this.removeSampleListeners(target);
      this._loadingSamples.remove(target);
      this._soundManager.events.dispatchEvent?.(
        new TraxSongLoadEvent(TraxSongLoadEvent.TRAX_LOAD_FAILED, this._soundManager.loadingSongId),
      );
      this._loadErrorCallback();
    }
  }, "ioErrorHandler");
  removeSampleListeners(sound) {
    sound.removeEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.removeEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
  }
  processLoadedSample(sound) {
    let sampleId = this._loadingSamples.remove(sound);
    if (sampleId == null || this._traxSamples.getValue(sampleId) != null) return;
    let byteArray = new ByteArray();
    let length = sound.length;
    sound.extract(byteArray, Math.floor(length * 44.1));
    let traxSample = new TraxSample(
      byteArray,
      sampleId,
      TraxSample.SAMPLE_FREQUENCY_44KHZ,
      TraxSample.SAMPLE_SCALE_16BIT,
    );
    this._traxSamples.add(sampleId, traxSample);
  }
  processLoadedSamples() {
    if (this._loadedSamples.length === 0) return;
    let timer = getTimer();
    let now = timer;
    for (; now - timer < TraxSampleManager.SAMPLE_PROCESS_LIMIT_MS && this._loadedSamples.length > 0;) {
      let sound = this._loadedSamples.splice(0, 1)[0];
      if (sound != null) {
        this.processLoadedSample(sound);
      }
      now = getTimer();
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
    let totalLength = 0;
    let purgeCandidates = [];
    let samplesIdsInUse = this._soundManager?.musicController?.samplesIdsInUse ?? [];
    for (let i = 0; i < this._traxSamples.length; i++) {
      let key = this._traxSamples.getKey(i) ?? -1;
      let withIndex = this._traxSamples.getWithIndex(i);
      if (withIndex != null) {
        if (withIndex.usageCount !== 0 && !samplesIdsInUse.includes(key)) {
          purgeCandidates.push(withIndex);
        }
        totalLength += withIndex.length;
      }
    }
    if (totalLength > TraxSampleManager.SAMPLE_LENGTH_MEMORY_LIMIT) {
      let purgedIds = [];
      purgeCandidates.sort(this.orderUsageAndTimeStamp);
      let purgedLength = 0;
      let candidateIndex = 0;
      for (
        ;
        purgedLength < totalLength - TraxSampleManager.SAMPLE_LENGTH_PURGE_TO &&
        candidateIndex < purgeCandidates.length;
      ) {
        let candidate = purgeCandidates[candidateIndex++];
        purgedLength += candidate.length;
        purgedIds.push(candidate.id);
      }
      for (let purgedId of purgedIds) {
        this._traxSamples.getValue(purgedId)?.dispose();
        this._traxSamples.remove(purgedId);
      }
      this._soundManager?.musicController?.samplesUnloaded(purgedIds);
    }
  }
  orderUsageAndTimeStamp = __name(
    (first, second) =>
      first.usageCount < second.usageCount
        ? -1
        : first.usageCount > second.usageCount
          ? 1
          : first.usageTimeStamp < second.usageTimeStamp
            ? -1
            : first.usageTimeStamp > second.usageTimeStamp
              ? 1
              : 0,
    "orderUsageAndTimeStamp",
  );
};
