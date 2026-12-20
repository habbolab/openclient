var SoundChannel = class extends EventDispatcher {
  constructor(onSampleData, r = 0, a = 0, soundTransform = new SoundTransform()) {
    super();
    this.onSampleData = onSampleData;
    this._startOffsetSeconds = Math.max(0, r);
    this._loopsRemaining = Math.max(0, a | 0);
    this._soundTransform = soundTransform;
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
    let context = this._context;
    return context == null || (this._workletNode != null && !this._workletStarted) || this._workletStarting
      ? this._startOffsetSeconds * 1e3
      : Math.min(
          this._duration,
          Math.max(0, this._startOffsetSeconds + (context.currentTime - this._contextStartTime)),
        ) * 1e3;
  }
  get soundTransform() {
    return this._soundTransform;
  }
  set soundTransform(soundTransform) {
    this._soundTransform = soundTransform;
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
        let audioContext = getAudioContext(t.sampleRate);
        if (audioContext == null || audioContext.sampleRate !== t.sampleRate)
          throw new Error("Requested audio sample rate is unavailable");
        this._context = audioContext;
        this._duration = Math.max(0, t.frames / t.sampleRate);
        if (audioContext.state === "suspended") {
          audioContext.resume().catch(() => {});
        }
        this.createOutputNodes(audioContext);
        this.createWorkletNode(audioContext, t);
      } catch (error) {
        queueMicrotask(() => this.failPlayback(error));
      }
    }
  }
  async createWorkletNode(t, r) {
    try {
      await loadAudioWorkletModule(t, r.name, r.module);
      if (this._channelStopped) return;
      let audioWorkletNode = new AudioWorkletNode(t, r.name, {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: r.options,
      });
      this._workletNode = audioWorkletNode;
      audioWorkletNode.port.onmessage = (s) => {
        if (!(this._channelStopped || this._workletNode !== audioWorkletNode)) {
          if (s.data[0] === "started") {
            this._contextStartTime = s.data[1];
            this._workletStarted = true;
          } else {
            this.stop();
            this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
          }
        }
      };
      audioWorkletNode.onprocessorerror = () => this.failPlayback(new Error("AudioWorklet processor failed"));
      if (this._fadeGainNode != null) {
        audioWorkletNode.connect(this._fadeGainNode);
      }
      this._workletStarting = false;
      if (this._fadeEndTime != null) {
        audioWorkletNode.port.postMessage(["fade", this._fadeEndTime]);
      }
    } catch (error) {
      forgetAudioWorkletModule(t, r.name);
      this.failPlayback(error);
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
    let context = this._context;
    if (context == null || this._fadeGainNode == null || this._fadeEndTime != null) return;
    this._fadeEndTime = context.currentTime + Math.max(0, t);
    let gain = this._fadeGainNode.gain;
    gain.cancelScheduledValues(context.currentTime);
    gain.setValueAtTime(gain.value, context.currentTime);
    gain.linearRampToValueAtTime(0, this._fadeEndTime);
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
    let audioContext = getAudioContext();
    this._context = audioContext;
    if (audioContext == null) return;
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    this.releaseAudioNodes();
    let bufferSource = audioContext.createBufferSource();
    let gain = audioContext.createGain();
    let d = typeof audioContext.createStereoPanner == "function" ? audioContext.createStereoPanner() : null;
    bufferSource.buffer = t;
    bufferSource.connect(gain);
    if (d != null) {
      gain.connect(d);
      d.connect(audioContext.destination);
    } else {
      gain.connect(audioContext.destination);
    }
    this._bufferSourceNode = bufferSource;
    this._volumeGainNode = gain;
    this._stereoPannerNode = d;
    this._startOffsetSeconds = Math.max(0, r);
    this._contextStartTime = audioContext.currentTime;
    this.applySoundTransform();
    bufferSource.onended = () => {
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
    bufferSource.start(0, Math.min(this._startOffsetSeconds, t.duration));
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
