var HabboSoundWithPitch = class HabboSoundWithPitch extends HabboSoundBase {
  static {
    __name(this, "HabboSoundWithPitch");
  }
  static SILENT_START_MS = 50;
  static FADE_IN_END_MS = 175;
  static _sampleCache = new WeakMap();
  _pitch;
  _pitchedSound;
  _loadedSamples = null;
  _sampleCacheEntry = null;
  _pitchBufferEntry = null;
  _sampleCount = 0;
  _habboSoundWithPitchElapsedTime = 0;
  _playStartTime = 0;
  _fullVolumeApplied = false;
  constructor(e, t = 1) {
    super(e);
    this._pitch = t;
    this._pitchedSound = new Sound();
    try {
      this.loadSamples();
      this.setPitch(this._pitch);
    } catch (r) {
      throw (this.dispose(), r);
    }
  }
  dispose() {
    super.dispose();
    this.releasePitchBuffer();
    if (this._sampleCacheEntry != null && --this._sampleCacheEntry.consumers === 0) {
      HabboSoundWithPitch._sampleCache.delete(this._sampleCacheEntry.source);
    }
    this._sampleCacheEntry = null;
    this._pitchedSound = null;
    this._loadedSamples = null;
  }
  play(e = 0) {
    this.stop();
    this._playStartTime = this._habboSoundWithPitchElapsedTime;
    this._fullVolumeApplied = false;
    this.setComplete(false);
    this.setSoundChannel(this._pitchedSound?.play(0, 0, new SoundTransform(0)) ?? null);
    return true;
  }
  disposeWhenComplete() {
    let e = this.getSoundChannel();
    if (e == null || this._pitchedSound?.audioBuffer == null) {
      this.dispose();
      return;
    }
    let t = __name(() => {
      e.removeEventListener(FlashEvent.COMPLETE, t);
      this.dispose();
    }, "onComplete");
    e.addEventListener(FlashEvent.COMPLETE, t);
  }
  stop() {
    this.getSoundChannel()?.stop();
    return true;
  }
  update(e) {
    this._habboSoundWithPitchElapsedTime += e;
    let t = this._habboSoundWithPitchElapsedTime - this._playStartTime;
    if (this._playStartTime > 0 && t < HabboSoundWithPitch.SILENT_START_MS) {
      this.setChannelVolume(0);
    } else {
      if (
        this._playStartTime > 0 &&
        t >= HabboSoundWithPitch.SILENT_START_MS &&
        t < HabboSoundWithPitch.FADE_IN_END_MS
      ) {
        this.setChannelVolume(this.volume * (t / HabboSoundWithPitch.FADE_IN_END_MS));
      } else {
        if (!this._fullVolumeApplied) {
          this.setChannelVolume(this.volume);
          this._fullVolumeApplied = true;
        }
      }
    }
  }
  get disposed() {
    return this._loadedSamples == null;
  }
  setPitch(e) {
    if (this._loadedSamples == null || this._pitchedSound == null) return;
    let t = this._sampleCacheEntry?.pitchBuffers.get(e);
    if (t != null) {
      this._pitchedSound.setAudioBuffer(t.buffer);
      t.consumers++;
      this.releasePitchBuffer();
      this._pitchBufferEntry = t;
      this._pitch = e;
      return;
    }
    let r = new Uint8Array(Math.max(0, Math.floor(this._loadedSamples.length * e)) * 8);
    let a = new DataView(r.buffer);
    let s = Math.floor(this._loadedSamples.length * e);
    let o = 0;
    let d = 0;
    for (let l = 0; l < s; l++) {
      let b = Math.floor(o);
      if (b >= this._loadedSamples.length) break;
      let _ = this._loadedSamples[b] ?? 0;
      a.setFloat32(d, _, false);
      a.setFloat32(d + 4, _, false);
      d += 8;
      o += e;
    }
    this._pitchedSound.loadPCMFromByteArray(
      ByteArray.wrapBytes(r.subarray(0, d)),
      d / 8,
      "float",
      true,
      this._sampleCacheEntry?.source.sampleRate,
    );
    let c = this._pitchedSound.audioBuffer;
    let f = c != null && this._sampleCacheEntry != null ? { buffer: c, consumers: 1 } : null;
    if (f != null) {
      this._sampleCacheEntry?.pitchBuffers.set(e, f);
    }
    this.releasePitchBuffer();
    this._pitchBufferEntry = f;
    this._pitch = e;
  }
  releasePitchBuffer() {
    if (this._pitchBufferEntry != null && --this._pitchBufferEntry.consumers === 0) {
      this._sampleCacheEntry?.pitchBuffers.delete(this._pitch);
    }
    this._pitchBufferEntry = null;
  }
  loadSamples() {
    let e = this.getSoundObject()?.audioBuffer;
    if (e == null) {
      this._loadedSamples = new Float32Array(0);
      this._sampleCount = 0;
      return;
    }
    let t = HabboSoundWithPitch._sampleCache.get(e);
    if (t == null) {
      let r = e.getChannelData(0).slice();
      t = { source: e, samples: r, pitchBuffers: new Map(), consumers: 0 };
      HabboSoundWithPitch._sampleCache.set(e, t);
    }
    t.consumers++;
    this._sampleCacheEntry = t;
    this._loadedSamples = t.samples;
    this._sampleCount = t.samples.length;
  }
};
