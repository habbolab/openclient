var SoundChannel = class extends EventDispatcher {
  constructor(t, r = 0, a = 0, s = new SoundTransform()) {
    super();
    this.onSampleData = t;
    this._startOffsetSeconds = Math.max(0, r);
    this._loopsRemaining = Math.max(0, a | 0);
    this._soundTransform = s;
  }
  static {
    __name(this, "SoundChannel");
  }
  _bufferSourceNode = null;
  _volumeGainNode = null;
  _fadeGainNode = null;
  _stereoPannerNode = null;
  _startOffsetSeconds = 0;
  _contextStartTime = 0;
  _loopsRemaining = 0;
  _channelStopped = false;
  _soundTransform;
  _context = null;
  _workletNode = null;
  _workletStarting = false;
  _workletStarted = false;
  _duration = Number.POSITIVE_INFINITY;
  _fadeEndTime = null;
  get position() {
    if (this._bufferSourceNode == null && this._workletNode == null && !this._workletStarting)
      return this._startOffsetSeconds * 1e3;
    let t = this._context;
    return t == null || (this._workletNode != null && !this._workletStarted) || this._workletStarting
      ? this._startOffsetSeconds * 1e3
      : Math.min(this._duration, Math.max(0, this._startOffsetSeconds + (t.currentTime - this._contextStartTime))) *
          1e3;
  }
  get soundTransform() {
    return this._soundTransform;
  }
  set soundTransform(t) {
    this._soundTransform = t;
    this.applySoundTransform();
  }
  start() {
    this.onSampleData.whenReady().then((t) => {
      if (!(this._channelStopped || t == null)) {
        this.playAudioBuffer(t, this._startOffsetSeconds);
      }
    });
  }
  startWorkletStream(t) {
    if (!this._channelStopped) {
      this._workletStarting = true;
      try {
        let r = getAudioContext(t.sampleRate);
        if (r == null || r.sampleRate !== t.sampleRate) throw new Error("Requested audio sample rate is unavailable");
        this._context = r;
        this._duration = Math.max(0, t.frames / t.sampleRate);
        if (r.state === "suspended") {
          r.resume().catch(() => {});
        }
        this.createOutputNodes(r);
        this.createWorkletNode(r, t);
      } catch (r) {
        queueMicrotask(() => this.failPlayback(r));
      }
    }
  }
  async createWorkletNode(t, r) {
    try {
      await loadAudioWorkletModule(t, r.name, r.module);
      if (this._channelStopped) return;
      let a = new AudioWorkletNode(t, r.name, {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: r.options,
      });
      this._workletNode = a;
      a.port.onmessage = (s) => {
        if (!(this._channelStopped || this._workletNode !== a)) {
          if (s.data[0] === "started") {
            this._contextStartTime = s.data[1];
            this._workletStarted = true;
          } else {
            this.stop();
            this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
          }
        }
      };
      a.onprocessorerror = () => this.failPlayback(new Error("AudioWorklet processor failed"));
      if (this._fadeGainNode != null) {
        a.connect(this._fadeGainNode);
      }
      this._workletStarting = false;
      if (this._fadeEndTime != null) {
        a.port.postMessage(["fade", this._fadeEndTime]);
      }
    } catch (a) {
      forgetAudioWorkletModule(t, r.name);
      this.failPlayback(a);
    }
  }
  createOutputNodes(t) {
    this._volumeGainNode = t.createGain();
    this._fadeGainNode = t.createGain();
    this._fadeGainNode.connect(this._volumeGainNode);
    this._stereoPannerNode = typeof t.createStereoPanner == "function" ? t.createStereoPanner() : null;
    if (this._stereoPannerNode != null) {
      this._volumeGainNode.connect(this._stereoPannerNode);
      this._stereoPannerNode.connect(t.destination);
    } else {
      this._volumeGainNode.connect(t.destination);
    }
    this.applySoundTransform();
  }
  fadeOutOver(t) {
    let r = this._context;
    if (r == null || this._fadeGainNode == null || this._fadeEndTime != null) return;
    this._fadeEndTime = r.currentTime + Math.max(0, t);
    let a = this._fadeGainNode.gain;
    a.cancelScheduledValues(r.currentTime);
    a.setValueAtTime(a.value, r.currentTime);
    a.linearRampToValueAtTime(0, this._fadeEndTime);
    this._workletNode?.port.postMessage(["fade", this._fadeEndTime]);
  }
  failPlayback(t) {
    if (!this._channelStopped) {
      this.stop();
      this.onSampleData.dispatchEvent(
        new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, t instanceof Error ? t.message : String(t)),
      );
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  stop() {
    this._channelStopped = true;
    this.releaseAudioNodes();
  }
  playAudioBuffer(t, r) {
    let a = getAudioContext();
    this._context = a;
    if (a == null) return;
    if (a.state === "suspended") {
      a.resume().catch(() => {});
    }
    this.releaseAudioNodes();
    let s = a.createBufferSource();
    let o = a.createGain();
    let d = typeof a.createStereoPanner == "function" ? a.createStereoPanner() : null;
    s.buffer = t;
    s.connect(o);
    if (d != null) {
      o.connect(d);
      d.connect(a.destination);
    } else {
      o.connect(a.destination);
    }
    this._bufferSourceNode = s;
    this._volumeGainNode = o;
    this._stereoPannerNode = d;
    this._startOffsetSeconds = Math.max(0, r);
    this._contextStartTime = a.currentTime;
    this.applySoundTransform();
    s.onended = () => {
      if (!this._channelStopped) {
        if (this._loopsRemaining > 0) {
          this._loopsRemaining -= 1;
          this.playAudioBuffer(t, 0);
          return;
        }
        this.releaseAudioNodes();
        this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
      }
    };
    s.start(0, Math.min(this._startOffsetSeconds, t.duration));
  }
  applySoundTransform() {
    if (this._volumeGainNode != null) {
      this._volumeGainNode.gain.value = Math.max(0, this._soundTransform.volume);
    }
    if (this._stereoPannerNode != null) {
      this._stereoPannerNode.pan.value = Math.max(-1, Math.min(1, this._soundTransform.pan));
    }
  }
  releaseAudioNodes() {
    this._workletStarting = false;
    if (this._workletNode != null) {
      this._workletNode.port.onmessage = null;
      this._workletNode.onprocessorerror = null;
      this._workletNode.port.postMessage(["stop"]);
      this._workletNode.port.close();
      this._workletNode.disconnect();
      this._workletNode = null;
    }
    if (this._bufferSourceNode != null) {
      this._bufferSourceNode.onended = null;
      try {
        this._bufferSourceNode.stop();
      } catch {}
      this._bufferSourceNode.disconnect();
      this._bufferSourceNode = null;
    }
    this._volumeGainNode?.disconnect();
    this._fadeGainNode?.disconnect();
    this._stereoPannerNode?.disconnect();
    this._volumeGainNode = null;
    this._fadeGainNode = null;
    this._stereoPannerNode = null;
  }
};
