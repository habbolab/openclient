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
  constructor(sound, pitch = 1) {
    super(sound);
    this._pitch = pitch;
    this._pitchedSound = new Sound();
    try {
      this.loadSamples();
      this.setPitch(this._pitch);
    } catch (error) {
      throw (this.dispose(), error);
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
    let soundChannel = this.getSoundChannel();
    if (soundChannel == null || this._pitchedSound?.audioBuffer == null) {
      this.dispose();
      return;
    }
    let t = __name(() => {
      soundChannel.removeEventListener(FlashEvent.COMPLETE, t);
      this.dispose();
    }, "onComplete");
    soundChannel.addEventListener(FlashEvent.COMPLETE, t);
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
  setPitch(pitch) {
    if (this._loadedSamples == null || this._pitchedSound == null) return;
    let t = this._sampleCacheEntry?.pitchBuffers.get(pitch);
    if (t != null) {
      this._pitchedSound.setAudioBuffer(t.buffer);
      t.consumers++;
      this.releasePitchBuffer();
      this._pitchBufferEntry = t;
      this._pitch = pitch;
      return;
    }
    let uint8Array = new Uint8Array(Math.max(0, Math.floor(this._loadedSamples.length * pitch)) * 8);
    let dataView = new DataView(uint8Array.buffer);
    let s = Math.floor(this._loadedSamples.length * pitch);
    let o = 0;
    let d = 0;
    for (let i = 0; i < s; i++) {
      let b = Math.floor(o);
      if (b >= this._loadedSamples.length) break;
      let _ = this._loadedSamples[b] ?? 0;
      dataView.setFloat32(d, _, false);
      dataView.setFloat32(d + 4, _, false);
      d += 8;
      o += pitch;
    }
    this._pitchedSound.loadPCMFromByteArray(
      ByteArray.wrapBytes(uint8Array.subarray(0, d)),
      d / 8,
      "float",
      true,
      this._sampleCacheEntry?.source.sampleRate,
    );
    let audioBuffer = this._pitchedSound.audioBuffer;
    let f = audioBuffer != null && this._sampleCacheEntry != null ? { buffer: audioBuffer, consumers: 1 } : null;
    if (f != null) {
      this._sampleCacheEntry?.pitchBuffers.set(pitch, f);
    }
    this.releasePitchBuffer();
    this._pitchBufferEntry = f;
    this._pitch = pitch;
  }
  releasePitchBuffer() {
    if (this._pitchBufferEntry != null && --this._pitchBufferEntry.consumers === 0) {
      this._sampleCacheEntry?.pitchBuffers.delete(this._pitch);
    }
    this._pitchBufferEntry = null;
  }
  loadSamples() {
    let audioBuffer = this.getSoundObject()?.audioBuffer;
    if (audioBuffer == null) {
      this._loadedSamples = new Float32Array(0);
      this._sampleCount = 0;
      return;
    }
    let t = HabboSoundWithPitch._sampleCache.get(audioBuffer);
    if (t == null) {
      let r = audioBuffer.getChannelData(0).slice();
      t = { source: audioBuffer, samples: r, pitchBuffers: new Map(), consumers: 0 };
      HabboSoundWithPitch._sampleCache.set(audioBuffer, t);
    }
    t.consumers++;
    this._sampleCacheEntry = t;
    this._loadedSamples = t.samples;
    this._sampleCount = t.samples.length;
  }
};
