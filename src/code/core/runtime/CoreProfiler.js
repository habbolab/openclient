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
  constructor(context) {
    super(context, 0, null);
  }
  dispose() {
    if (!this.disposed) {
      for (let agent of this._profilerAgentsByReceiver.values()) agent.dispose();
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
  update(receiver, elapsed) {
    this.getProfilerAgentForReceiver(receiver).update(elapsed);
  }
  getProfilerAgentsInArray() {
    let agents = [];
    for (let [receiver, agent] of this._profilerAgentsByReceiver.entries())
      if (receiver.disposed) {
        agent.dispose();
        this._profilerAgentsByReceiver.delete(receiver);
      } else {
        agents.push(agent);
      }
    return agents;
  }
  getProfilerAgentForReceiver(receiver) {
    let agent = this._profilerAgentsByReceiver.get(receiver);
    return agent ?? this.addProfilerAgentForReceiver(receiver);
  }
  addProfilerAgentForReceiver(receiver) {
    if (this._profilerAgentsByReceiver.has(receiver)) throw new Error("Profiler for receiver already exists!");
    let profilerAgent = new ProfilerAgent(receiver);
    this._profilerAgentsByReceiver.set(receiver, profilerAgent);
    return profilerAgent;
  }
  addStartEventListener(listener) {
    this.events.addEventListener?.(CoreProfiler.PROFILER_START, listener);
  }
  addStopEventListener(listener) {
    this.events.addEventListener?.(CoreProfiler.PROFILER_STOP, listener);
  }
  removeStartEventListener(listener) {
    this.events.removeEventListener?.(CoreProfiler.PROFILER_START, listener);
  }
  removeStopEventListener(listener) {
    this.events.removeEventListener?.(CoreProfiler.PROFILER_STOP, listener);
  }
};
