var TraxSequencer = class TraxSequencer {
  constructor(e, t, r, a) {
    this._songId = e;
    this._traxData = t;
    this._samplesById = r;
    this._events = a;
  }
  static {
    __name(this, "TraxSequencer");
  }
  static SAMPLES_PER_SECOND = 44100;
  static LEGACY_SAMPLES_PER_BAR = 88e3;
  static SAMPLES_PER_BAR = 88200;
  static ROUND_UP_THRESHOLD_BIAS = 0.875;
  _disposed = false;
  _volume = 1;
  onSampleData = new Sound();
  _soundChannel = null;
  _ready = true;
  _playLengthSamples = 0;
  _positionSamples = 0;
  _channelSequences = [];
  _prepared = false;
  _isFinished = true;
  _lengthSamples = 0;
  _fadeInLengthSamples = 0;
  _fadeOutLengthSamples = 0;
  _useCutMode = false;
  _playStartSamples = 0;
  _playEndSamples = 0;
  set position(e) {
    this._positionSamples = Math.max(0, Math.floor(e * TraxSequencer.SAMPLES_PER_SECOND));
  }
  get volume() {
    return this._volume;
  }
  get position() {
    return this._soundChannel != null
      ? this._playStartSamples / TraxSequencer.SAMPLES_PER_SECOND + this._soundChannel.position / 1e3
      : this._positionSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  get ready() {
    return this._ready;
  }
  set ready(e) {
    this._ready = e;
  }
  get finished() {
    return this._isFinished;
  }
  get fadeOutSeconds() {
    return this._fadeOutLengthSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  set fadeOutSeconds(e) {
    this._fadeOutLengthSamples = Math.floor(e * TraxSequencer.SAMPLES_PER_SECOND);
  }
  get fadeInSeconds() {
    return this._fadeInLengthSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  set fadeInSeconds(e) {
    this._fadeInLengthSamples = Math.floor(e * TraxSequencer.SAMPLES_PER_SECOND);
  }
  get traxData() {
    return this._traxData;
  }
  set volume(e) {
    this._volume = e;
    if (this._soundChannel != null) {
      this._soundChannel.soundTransform = new SoundTransform(this._volume);
    }
  }
  get length() {
    return this._lengthSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.stopImmediately();
      this._channelSequences = null;
      this._events = null;
      this._samplesById = null;
      this._traxData = null;
      this._disposed = true;
    }
  }
  prepare() {
    return !(
      !this._ready ||
      (!this._prepared &&
        this._traxData != null &&
        ((this._useCutMode = this._traxData.hasMetaData && this._traxData.metaCutMode),
        !(this._useCutMode ? this.prepareSequence() : this.prepareLegacySequence())))
    );
  }
  prepareLegacySequence() {
    if (this._channelSequences == null) return false;
    let e = Date.now();
    for (let t of this._traxData.channels) {
      let r = new HabboMap();
      let a = 0;
      let s = 0;
      for (let o = 0; o < t.itemCount; o++) {
        let d = t.getItem(o);
        let c = d == null ? null : this._samplesById.getValue(d.id);
        if (c == null || d == null) return false;
        c.setUsageFromSong(this._songId, e);
        let f = this.getSampleBars(c.length);
        let l = Math.floor(d.length / f);
        for (let b = 0; b < l; b++) {
          if (d.id !== 0) {
            r.add(a, c);
          }
          s += f;
          a = s * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
        }
        if (this._lengthSamples < a) {
          this._lengthSamples = a;
        }
      }
      this._channelSequences.push(r);
    }
    this._prepared = true;
    return true;
  }
  prepareSequence() {
    if (this._channelSequences == null) return false;
    let e = Date.now();
    for (let t of this._traxData.channels) {
      let r = new HabboMap();
      let a = 0;
      let s = 0;
      let o = false;
      for (let d = 0; d < t.itemCount; d++) {
        let c = t.getItem(d);
        let f = c == null ? null : this._samplesById.getValue(c.id);
        if (f == null || c == null) return false;
        f.setUsageFromSong(this._songId, e);
        let l = s;
        let b = a;
        let _ = this.getSampleBars(f.length);
        let u = c.length;
        for (; l < s + u;) {
          if (c.id !== 0 || o) {
            r.add(b, f);
            o = false;
          }
          l += _;
          b = l * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
          if (l > s + u) {
            o = true;
          }
        }
        s += c.length;
        a = s * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
        if (this._lengthSamples < a) {
          this._lengthSamples = a;
        }
      }
      this._channelSequences.push(r);
    }
    this._prepared = true;
    return true;
  }
  play(e = 0) {
    return this.prepare()
      ? (this._soundChannel != null && this.stopImmediately(),
        (this._isFinished = false),
        (this._playLengthSamples = Math.floor(e * TraxSequencer.SAMPLES_PER_SECOND)),
        (this._playStartSamples = this._positionSamples),
        (this._playEndSamples =
          this._playLengthSamples > 0
            ? Math.min(this._lengthSamples, this._positionSamples + this._playLengthSamples)
            : this._lengthSamples),
        (this.onSampleData = new Sound()),
        (this._soundChannel = this.onSampleData.playWorkletStream(
          {
            module: traxWorkletSource,
            name: "habbo-trax",
            sampleRate: TraxSequencer.SAMPLES_PER_SECOND,
            frames: this._playEndSamples - this._playStartSamples,
            options: this.createWorkletOptions(),
          },
          new SoundTransform(this._volume),
        )),
        this._soundChannel?.addEventListener(FlashEvent.COMPLETE, this.onSoundComplete),
        true)
      : false;
  }
  render(e) {
    if (!this.prepare()) return false;
    let t = this._positionSamples;
    let r = this.renderSamples();
    for (r.bytes.position = 0; r.bytes.bytesAvailable >= 4;) e.data.writeFloat(r.bytes.readFloat());
    this._positionSamples = t;
    return true;
  }
  stop() {
    if (this._fadeOutLengthSamples > 0 && !this._isFinished) {
      this.stopWithFadeout();
    } else {
      this.playingComplete();
    }
    return true;
  }
  stopImmediately() {
    this._soundChannel?.removeEventListener(FlashEvent.COMPLETE, this.onSoundComplete);
    this._soundChannel?.stop();
    this._soundChannel = null;
    this.onSampleData = null;
  }
  stopWithFadeout() {
    this._soundChannel?.fadeOutOver(this.fadeOutSeconds);
  }
  getSampleBars(e) {
    let t = e / TraxSequencer.SAMPLES_PER_BAR;
    return this._useCutMode ? Math.round(t) : Math.floor(t + TraxSequencer.ROUND_UP_THRESHOLD_BIAS);
  }
  collectChannelSequences() {
    return (this._channelSequences ?? []).map((e) => {
      let t = [];
      for (let r = 0; r < e.length; r++) {
        let a = e.getWithIndex(r);
        if (a != null) {
          t.push({ start: e.getKey(r) ?? 0, sample: a });
        }
      }
      return t;
    });
  }
  createWorkletOptions() {
    let e = [];
    let t = new Map();
    let r = this.collectChannelSequences().map((a) =>
      a.map(({ start: s, sample: o }) => {
        let d = t.get(o);
        if (d == null) {
          d = e.length;
          t.set(o, d);
          e.push(o.snapshot());
        }
        return [s, d];
      }),
    );
    return {
      samples: e,
      sequence: r,
      length: this._lengthSamples,
      start: this._playStartSamples,
      end: this._playEndSamples,
      fadeIn: this._fadeInLengthSamples,
      fadeOut: this._fadeOutLengthSamples,
    };
  }
  renderSamples() {
    let e = new ByteArray();
    let t =
      this._playLengthSamples > 0
        ? Math.min(this._lengthSamples, this._positionSamples + this._playLengthSamples)
        : this._lengthSamples;
    let r = new TraxMixer(
      this.collectChannelSequences(),
      this._lengthSamples,
      this._positionSamples,
      t,
      this._fadeInLengthSamples,
      this._fadeOutLengthSamples,
    );
    let a = new Float32Array(TraxMixer.BUFFER_LENGTH);
    let s;
    for (; (s = r.read(a, false)) > 0;)
      for (let o = 0; o < s; o++) {
        e.writeFloat(a[o]);
        e.writeFloat(a[o]);
      }
    e.position = 0;
    return { bytes: e, samples: Math.max(0, t - this._positionSamples) };
  }
  onSoundComplete = __name((e) => {
    if (!this._isFinished) {
      this._isFinished = true;
      this.playingComplete();
    }
  }, "onSoundComplete");
  playingComplete() {
    this._isFinished = true;
    this.stopImmediately();
    this._events.dispatchEvent?.(new SoundCompleteEvent(SoundCompleteEvent.TRAX_SONG_COMPLETE, this._songId));
  }
};
