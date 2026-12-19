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
    let a = new SoundChannel(this, e, t, r ?? new SoundTransform());
    a.start();
    return a;
  }
  playWorkletStream(e, t = new SoundTransform()) {
    let r = new SoundChannel(this, 0, 0, t);
    r.startWorkletStream(e);
    return r;
  }
  loadPCMFromByteArray(e, t, r = "float", a = true, s = defaultSampleRate) {
    let o = getAudioContext();
    if (o == null) return;
    let d = a ? 2 : 1;
    let c = Math.max(0, t | 0);
    let f = o.createBuffer(d, c, s);
    let l = Array.from({ length: d }, (m, v) => f.getChannelData(v));
    let b = e.toUint8Array();
    let _ = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let u = e.endian === "littleEndian";
    let p = 0;
    if (r === "float")
      for (let m = 0; m < c; m++)
        for (let v = 0; v < d; v++) {
          let w = 0;
          if (p + 4 <= b.byteLength) {
            w = _.getFloat32(p, u);
            p += 4;
          }
          l[v][m] = clampSample(w);
        }
    else if (r === "short")
      for (let m = 0; m < c; m++)
        for (let v = 0; v < d; v++) {
          let w = 0;
          if (p + 2 <= b.byteLength) {
            w = _.getInt16(p, u) / 32768;
            p += 2;
          }
          l[v][m] = clampSample(w);
        }
    else if (r === "byte")
      for (let m = 0; m < c; m++)
        for (let v = 0; v < d; v++) {
          let w = 0;
          if (p < b.byteLength) {
            w = (b[p] - 128) / 128;
            p += 1;
          }
          l[v][m] = clampSample(w);
        }
    else throw new Error(`Unsupported PCM format: ${r}`);
    this.setAudioBuffer(f);
  }
  extract(e, t, r = 0) {
    if (this.OUTPUT_SAMPLE_RATE == null) return 0;
    let a = Math.max(0, r | 0);
    let s = this.OUTPUT_SAMPLE_RATE.sampleRate;
    let o = Math.max(0, Math.floor((this.OUTPUT_SAMPLE_RATE.length * defaultSampleRate) / s - a));
    let d = Math.max(0, Math.min(t | 0, o));
    let c = this.OUTPUT_SAMPLE_RATE.getChannelData(0);
    let f = this.OUTPUT_SAMPLE_RATE.numberOfChannels > 1 ? this.OUTPUT_SAMPLE_RATE.getChannelData(1) : c;
    let l = new Uint8Array(d * 8);
    let b = new DataView(l.buffer);
    let _ = e.endian === "littleEndian";
    let u = 0;
    for (let p = 0; p < d; p++) {
      let m = ((a + p) * s) / defaultSampleRate;
      let v = Math.floor(m);
      let w = Math.min(v + 1, this.OUTPUT_SAMPLE_RATE.length - 1);
      let I = m - v;
      let C = c[v] ?? 0;
      let W = c[w] ?? 0;
      let T = f[v] ?? 0;
      let k = f[w] ?? 0;
      let S = C + (W - C) * I;
      let V = T + (k - T) * I;
      b.setFloat32(u, S, _);
      b.setFloat32(u + 4, V, _);
      u += 8;
    }
    e.writeBytes(ByteArray.wrapBytes(l));
    return d;
  }
  load(e) {
    let t = resolveHttpRequestUrl(e.url ?? "");
    if (t.length === 0) return;
    this._isBuffering = true;
    this._r598d8e1c0a9666?.abort();
    let r = new AbortController();
    this._r598d8e1c0a9666 = r;
    this._decodePromise = fetch(t, { signal: r.signal })
      .then(async (a) => {
        if (!a.ok) throw new Error(`Sound request failed with status ${a.status}`);
        let s = await a.arrayBuffer();
        return this.decodeAudioData(s, r.signal);
      })
      .catch(() => {
        if (!r.signal.aborted) {
          this._isBuffering = false;
          this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
        }
        return null;
      })
      .finally(() => {
        if (this._r598d8e1c0a9666 === r) {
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
      let r = getOfflineAudioContext();
      if (r == null) {
        this._isBuffering = false;
        return null;
      }
      let a = await r.decodeAudioData(e);
      return t?.aborted ? null : (this.setAudioBuffer(a), a);
    } catch {
      if (!t?.aborted) {
        this._isBuffering = false;
        this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
      }
      return null;
    }
  }
  setAudioBuffer(e) {
    this.OUTPUT_SAMPLE_RATE = e;
    this._isBuffering = false;
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }
};
