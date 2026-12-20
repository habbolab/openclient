var CoreProfiler = class CoreProfiler extends Component {
  static {
    __name(this, "CoreProfiler");
  }
  static PROFILER_START = "PROFILER_START";
  static PROFILER_STOP = "PROFILER_STOP";
  _profilerAgentsByReceiver = new Map();
  get numAssetLibraryInstances() {
    return AssetLibrary.numAssetLibraryInstances;
  }
  get numBitmapAssetInstances() {
    return BitmapDataAsset.instances;
  }
  get numAllocatedBitmapDataBytes() {
    return BitmapDataAsset.allocatedByteCount;
  }
  get numTrackedBitmapDataInstances() {
    return TrackedBitmapData.numInstances;
  }
  get numTrackedBitmapDataBytes() {
    return TrackedBitmapData.allocatedByteCount;
  }
  constructor(e) {
    super(e, 0, null);
  }
  dispose() {
    if (!this.disposed) {
      for (let e of this._profilerAgentsByReceiver.values()) e.dispose();
      this._profilerAgentsByReceiver.clear();
      super.dispose();
    }
  }
  gc() {
    System.pauseForGCIfCollectionImminent(0.25);
  }
  start() {
    this.events.dispatchEvent?.(new FlashEvent(CoreProfiler.PROFILER_START, false, false));
  }
  stop() {
    this.events.dispatchEvent?.(new FlashEvent(CoreProfiler.PROFILER_STOP, false, false));
  }
  update(e, t) {
    this.getProfilerAgentForReceiver(e).update(t);
  }
  getProfilerAgentsInArray() {
    let e = [];
    for (let [t, r] of this._profilerAgentsByReceiver.entries())
      if (t.disposed) {
        r.dispose();
        this._profilerAgentsByReceiver.delete(t);
      } else {
        e.push(r);
      }
    return e;
  }
  getProfilerAgentForReceiver(e) {
    let t = this._profilerAgentsByReceiver.get(e);
    return t ?? this.addProfilerAgentForReceiver(e);
  }
  addProfilerAgentForReceiver(e) {
    if (this._profilerAgentsByReceiver.has(e)) throw new Error("Profiler for receiver already exists!");
    let profilerAgent = new ProfilerAgent(e);
    this._profilerAgentsByReceiver.set(e, profilerAgent);
    return profilerAgent;
  }
  addStartEventListener(e) {
    this.events.addEventListener?.(CoreProfiler.PROFILER_START, e);
  }
  addStopEventListener(e) {
    this.events.addEventListener?.(CoreProfiler.PROFILER_STOP, e);
  }
  removeStartEventListener(e) {
    this.events.removeEventListener?.(CoreProfiler.PROFILER_START, e);
  }
  removeStopEventListener(e) {
    this.events.removeEventListener?.(CoreProfiler.PROFILER_STOP, e);
  }
};
