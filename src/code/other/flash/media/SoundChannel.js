var SoundChannel = class extends EventDispatcher {
  constructor(sound, startOffsetSeconds = 0, loops = 0, soundTransform = new SoundTransform()) {
    super();
    this.onSampleData = sound;
    this._startOffsetSeconds = Math.max(0, startOffsetSeconds);
    this._loopsRemaining = Math.max(0, loops | 0);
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
    this.onSampleData.whenReady().then((audioBuffer) => {
      if (!(this._channelStopped || audioBuffer == null)) {
        this.playAudioBuffer(audioBuffer, this._startOffsetSeconds);
      }
    });
  }
  startWorkletStream(config) {
    if (!this._channelStopped) {
      this._workletStarting = true;
      try {
        let audioContext = getAudioContext(config.sampleRate);
        if (audioContext == null || audioContext.sampleRate !== config.sampleRate)
          throw new Error("Requested audio sample rate is unavailable");
        this._context = audioContext;
        this._duration = Math.max(0, config.frames / config.sampleRate);
        if (audioContext.state === "suspended") {
          audioContext.resume().catch(() => {});
        }
        this.createOutputNodes(audioContext);
        this.createWorkletNode(audioContext, config);
      } catch (error) {
        queueMicrotask(() => this.failPlayback(error));
      }
    }
  }
  async createWorkletNode(audioContext, config) {
    try {
      await loadAudioWorkletModule(audioContext, config.name, config.module);
      if (this._channelStopped) return;
      let audioWorkletNode = new AudioWorkletNode(audioContext, config.name, {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: config.options,
      });
      this._workletNode = audioWorkletNode;
      audioWorkletNode.port.onmessage = (event) => {
        if (!(this._channelStopped || this._workletNode !== audioWorkletNode)) {
          if (event.data[0] === "started") {
            this._contextStartTime = event.data[1];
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
      forgetAudioWorkletModule(audioContext, config.name);
      this.failPlayback(error);
    }
  }
  createOutputNodes(audioContext) {
    this._volumeGainNode = audioContext.createGain();
    this._fadeGainNode = audioContext.createGain();
    this._fadeGainNode.connect(this._volumeGainNode);
    this._stereoPannerNode =
      typeof audioContext.createStereoPanner == "function" ? audioContext.createStereoPanner() : null;
    if (this._stereoPannerNode != null) {
      this._volumeGainNode.connect(this._stereoPannerNode);
      this._stereoPannerNode.connect(audioContext.destination);
    } else {
      this._volumeGainNode.connect(audioContext.destination);
    }
    this.applySoundTransform();
  }
  fadeOutOver(seconds) {
    let context = this._context;
    if (context == null || this._fadeGainNode == null || this._fadeEndTime != null) return;
    this._fadeEndTime = context.currentTime + Math.max(0, seconds);
    let gain = this._fadeGainNode.gain;
    gain.cancelScheduledValues(context.currentTime);
    gain.setValueAtTime(gain.value, context.currentTime);
    gain.linearRampToValueAtTime(0, this._fadeEndTime);
    this._workletNode?.port.postMessage(["fade", this._fadeEndTime]);
  }
  failPlayback(error) {
    if (!this._channelStopped) {
      this.stop();
      this.onSampleData.dispatchEvent(
        new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, error instanceof Error ? error.message : String(error)),
      );
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    }
  }
  stop() {
    this._channelStopped = true;
    this.releaseAudioNodes();
  }
  playAudioBuffer(audioBuffer, startOffsetSeconds) {
    let audioContext = getAudioContext();
    this._context = audioContext;
    if (audioContext == null) return;
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    this.releaseAudioNodes();
    let bufferSource = audioContext.createBufferSource();
    let gain = audioContext.createGain();
    let stereoPanner = typeof audioContext.createStereoPanner == "function" ? audioContext.createStereoPanner() : null;
    bufferSource.buffer = audioBuffer;
    bufferSource.connect(gain);
    if (stereoPanner != null) {
      gain.connect(stereoPanner);
      stereoPanner.connect(audioContext.destination);
    } else {
      gain.connect(audioContext.destination);
    }
    this._bufferSourceNode = bufferSource;
    this._volumeGainNode = gain;
    this._stereoPannerNode = stereoPanner;
    this._startOffsetSeconds = Math.max(0, startOffsetSeconds);
    this._contextStartTime = audioContext.currentTime;
    this.applySoundTransform();
    bufferSource.onended = () => {
      if (!this._channelStopped) {
        if (this._loopsRemaining > 0) {
          this._loopsRemaining -= 1;
          this.playAudioBuffer(audioBuffer, 0);
          return;
        }
        this.releaseAudioNodes();
        this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
      }
    };
    bufferSource.start(0, Math.min(this._startOffsetSeconds, audioBuffer.duration));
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
