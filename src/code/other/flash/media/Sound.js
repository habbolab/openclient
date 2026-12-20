var Sound = class Sound extends EventDispatcher {
  static {
    __name(this, "Sound");
  }
  OUTPUT_SAMPLE_RATE = null;
  _decodePromise = null;
  _isBuffering = false;
  _r598d8e1c0a9666 = null;
  constructor(e = null) {
    super();
    if (e != null) {
      this.assignSoundSource(e);
    }
  }
  get length() {
    return (this.OUTPUT_SAMPLE_RATE?.duration ?? 0) * 1e3;
  }
  get isBuffering() {
    return this._isBuffering;
  }
  get audioBuffer() {
    return this.OUTPUT_SAMPLE_RATE;
  }
  play(e = 0, t = 0, r = null) {
    let soundChannel = new SoundChannel(this, e, t, r ?? new SoundTransform());
    soundChannel.start();
    return soundChannel;
  }
  playWorkletStream(e, t = new SoundTransform()) {
    let soundChannel = new SoundChannel(this, 0, 0, t);
    soundChannel.startWorkletStream(e);
    return soundChannel;
  }
  loadPCMFromByteArray(e, t, r = "float", a = true, s = defaultSampleRate) {
    let audioContext = getAudioContext();
    if (audioContext == null) return;
    let d = a ? 2 : 1;
    let c = Math.max(0, t | 0);
    let buffer = audioContext.createBuffer(d, c, s);
    let l = Array.from({ length: d }, (m, v) => buffer.getChannelData(v));
    let b = e.toUint8Array();
    let dataView = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let u = e.endian === "littleEndian";
    let p = 0;
    if (r === "float")
      for (let i = 0; i < c; i++)
        for (let j = 0; j < d; j++) {
          let w = 0;
          if (p + 4 <= b.byteLength) {
            w = dataView.getFloat32(p, u);
            p += 4;
          }
          l[j][i] = clampSample(w);
        }
    else if (r === "short")
      for (let i = 0; i < c; i++)
        for (let j = 0; j < d; j++) {
          let w = 0;
          if (p + 2 <= b.byteLength) {
            w = dataView.getInt16(p, u) / 32768;
            p += 2;
          }
          l[j][i] = clampSample(w);
        }
    else if (r === "byte")
      for (let i = 0; i < c; i++)
        for (let j = 0; j < d; j++) {
          let w = 0;
          if (p < b.byteLength) {
            w = (b[p] - 128) / 128;
            p += 1;
          }
          l[j][i] = clampSample(w);
        }
    else throw new Error(`Unsupported PCM format: ${r}`);
    this.setAudioBuffer(buffer);
  }
  extract(e, t, r = 0) {
    if (this.OUTPUT_SAMPLE_RATE == null) return 0;
    let a = Math.max(0, r | 0);
    let sampleRate = this.OUTPUT_SAMPLE_RATE.sampleRate;
    let o = Math.max(0, Math.floor((this.OUTPUT_SAMPLE_RATE.length * defaultSampleRate) / sampleRate - a));
    let d = Math.max(0, Math.min(t | 0, o));
    let channelData = this.OUTPUT_SAMPLE_RATE.getChannelData(0);
    let f = this.OUTPUT_SAMPLE_RATE.numberOfChannels > 1 ? this.OUTPUT_SAMPLE_RATE.getChannelData(1) : channelData;
    let uint8Array = new Uint8Array(d * 8);
    let dataView = new DataView(uint8Array.buffer);
    let _ = e.endian === "littleEndian";
    let u = 0;
    for (let i = 0; i < d; i++) {
      let m = ((a + i) * sampleRate) / defaultSampleRate;
      let v = Math.floor(m);
      let w = Math.min(v + 1, this.OUTPUT_SAMPLE_RATE.length - 1);
      let I = m - v;
      let C = channelData[v] ?? 0;
      let W = channelData[w] ?? 0;
      let T = f[v] ?? 0;
      let k = f[w] ?? 0;
      let S = C + (W - C) * I;
      let V = T + (k - T) * I;
      dataView.setFloat32(u, S, _);
      dataView.setFloat32(u + 4, V, _);
      u += 8;
    }
    e.writeBytes(ByteArray.wrapBytes(uint8Array));
    return d;
  }
  load(e) {
    let t = resolveHttpRequestUrl(e.url ?? "");
    if (t.length === 0) return;
    this._isBuffering = true;
    this._r598d8e1c0a9666?.abort();
    let abortController = new AbortController();
    this._r598d8e1c0a9666 = abortController;
    this._decodePromise = fetch(t, { signal: abortController.signal })
      .then(async (a) => {
        if (!a.ok) throw new Error(`Sound request failed with status ${a.status}`);
        let s = await a.arrayBuffer();
        return this.decodeAudioData(s, abortController.signal);
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          this._isBuffering = false;
          this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
        }
        return null;
      })
      .finally(() => {
        if (this._r598d8e1c0a9666 === abortController) {
          this._r598d8e1c0a9666 = null;
        }
      });
  }
  close() {
    this._r598d8e1c0a9666?.abort();
    this._r598d8e1c0a9666 = null;
    this._isBuffering = false;
  }
  whenReady() {
    return this.OUTPUT_SAMPLE_RATE != null
      ? Promise.resolve(this.OUTPUT_SAMPLE_RATE)
      : (this._decodePromise ?? Promise.resolve(null));
  }
  assignSoundSource(e) {
    if (e instanceof Sound) {
      this.OUTPUT_SAMPLE_RATE = e.OUTPUT_SAMPLE_RATE;
      this._decodePromise = e._decodePromise;
      this._isBuffering = e._isBuffering;
      return;
    }
    if (e instanceof ByteArray || e instanceof ArrayBuffer || e instanceof Uint8Array) {
      this._isBuffering = true;
      this._decodePromise = this.decodeAudioData(copyToArrayBuffer(e));
      return;
    }
    this.setAudioBuffer(e);
  }
  async decodeAudioData(e, t) {
    try {
      let offlineAudioContext = getOfflineAudioContext();
      if (offlineAudioContext == null) {
        this._isBuffering = false;
        return null;
      }
      let a = await offlineAudioContext.decodeAudioData(e);
      return t?.aborted ? null : (this.setAudioBuffer(a), a);
    } catch {
      if (!t?.aborted) {
        this._isBuffering = false;
        this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
      }
      return null;
    }
  }
  setAudioBuffer(OUTPUT_SAMPLE_RATE) {
    this.OUTPUT_SAMPLE_RATE = OUTPUT_SAMPLE_RATE;
    this._isBuffering = false;
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }
};
