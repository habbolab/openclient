var TraxSequencer = class TraxSequencer {
  constructor(songId, traxData, samplesById, events) {
    this._songId = songId;
    this._traxData = traxData;
    this._samplesById = samplesById;
    this._events = events;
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
  set position(seconds) {
    this._positionSamples = Math.max(0, Math.floor(seconds * TraxSequencer.SAMPLES_PER_SECOND));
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
  set ready(ready) {
    this._ready = ready;
  }
  get finished() {
    return this._isFinished;
  }
  get fadeOutSeconds() {
    return this._fadeOutLengthSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  set fadeOutSeconds(seconds) {
    this._fadeOutLengthSamples = Math.floor(seconds * TraxSequencer.SAMPLES_PER_SECOND);
  }
  get fadeInSeconds() {
    return this._fadeInLengthSamples / TraxSequencer.SAMPLES_PER_SECOND;
  }
  set fadeInSeconds(seconds) {
    this._fadeInLengthSamples = Math.floor(seconds * TraxSequencer.SAMPLES_PER_SECOND);
  }
  get traxData() {
    return this._traxData;
  }
  set volume(volume) {
    this._volume = volume;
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
    let usageTimeStamp = Date.now();
    for (let channel of this._traxData.channels) {
      let habboMap = new HabboMap();
      let positionSamples = 0;
      let positionBars = 0;
      for (let i = 0; i < channel.itemCount; i++) {
        let item = channel.getItem(i);
        let sample = item == null ? null : this._samplesById.getValue(item.id);
        if (sample == null || item == null) return false;
        sample.setUsageFromSong(this._songId, usageTimeStamp);
        let sampleBars = this.getSampleBars(sample.length);
        let repeatCount = Math.floor(item.length / sampleBars);
        for (let j = 0; j < repeatCount; j++) {
          if (item.id !== 0) {
            habboMap.add(positionSamples, sample);
          }
          positionBars += sampleBars;
          positionSamples = positionBars * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
        }
        if (this._lengthSamples < positionSamples) {
          this._lengthSamples = positionSamples;
        }
      }
      this._channelSequences.push(habboMap);
    }
    this._prepared = true;
    return true;
  }
  prepareSequence() {
    if (this._channelSequences == null) return false;
    let usageTimeStamp = Date.now();
    for (let channel of this._traxData.channels) {
      let habboMap = new HabboMap();
      let positionSamples = 0;
      let positionBars = 0;
      let overshot = false;
      for (let i = 0; i < channel.itemCount; i++) {
        let item = channel.getItem(i);
        let sample = item == null ? null : this._samplesById.getValue(item.id);
        if (sample == null || item == null) return false;
        sample.setUsageFromSong(this._songId, usageTimeStamp);
        let barCursor = positionBars;
        let startSamples = positionSamples;
        let sampleBars = this.getSampleBars(sample.length);
        let length = item.length;
        for (; barCursor < positionBars + length;) {
          if (item.id !== 0 || overshot) {
            habboMap.add(startSamples, sample);
            overshot = false;
          }
          barCursor += sampleBars;
          startSamples = barCursor * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
          if (barCursor > positionBars + length) {
            overshot = true;
          }
        }
        positionBars += item.length;
        positionSamples = positionBars * TraxSequencer.LEGACY_SAMPLES_PER_BAR;
        if (this._lengthSamples < positionSamples) {
          this._lengthSamples = positionSamples;
        }
      }
      this._channelSequences.push(habboMap);
    }
    this._prepared = true;
    return true;
  }
  play(lengthSeconds = 0) {
    return this.prepare()
      ? (this._soundChannel != null && this.stopImmediately(),
        (this._isFinished = false),
        (this._playLengthSamples = Math.floor(lengthSeconds * TraxSequencer.SAMPLES_PER_SECOND)),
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
  render(sampleDataEvent) {
    if (!this.prepare()) return false;
    let positionSamples = this._positionSamples;
    let rendered = this.renderSamples();
    for (rendered.bytes.position = 0; rendered.bytes.bytesAvailable >= 4;)
      sampleDataEvent.data.writeFloat(rendered.bytes.readFloat());
    this._positionSamples = positionSamples;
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
  getSampleBars(lengthSamples) {
    let bars = lengthSamples / TraxSequencer.SAMPLES_PER_BAR;
    return this._useCutMode ? Math.round(bars) : Math.floor(bars + TraxSequencer.ROUND_UP_THRESHOLD_BIAS);
  }
  collectChannelSequences() {
    return (this._channelSequences ?? []).map((channelSequence) => {
      let entries = [];
      for (let i = 0; i < channelSequence.length; i++) {
        let withIndex = channelSequence.getWithIndex(i);
        if (withIndex != null) {
          entries.push({ start: channelSequence.getKey(i) ?? 0, sample: withIndex });
        }
      }
      return entries;
    });
  }
  createWorkletOptions() {
    let snapshots = [];
    let map = new Map();
    let sequence = this.collectChannelSequences().map((channelSequence) =>
      channelSequence.map(({ start, sample }) => {
        let index = map.get(sample);
        if (index == null) {
          index = snapshots.length;
          map.set(sample, index);
          snapshots.push(sample.snapshot());
        }
        return [start, index];
      }),
    );
    return {
      samples: snapshots,
      sequence,
      length: this._lengthSamples,
      start: this._playStartSamples,
      end: this._playEndSamples,
      fadeIn: this._fadeInLengthSamples,
      fadeOut: this._fadeOutLengthSamples,
    };
  }
  renderSamples() {
    let byteArray = new ByteArray();
    let endSamples =
      this._playLengthSamples > 0
        ? Math.min(this._lengthSamples, this._positionSamples + this._playLengthSamples)
        : this._lengthSamples;
    let traxMixer = new TraxMixer(
      this.collectChannelSequences(),
      this._lengthSamples,
      this._positionSamples,
      endSamples,
      this._fadeInLengthSamples,
      this._fadeOutLengthSamples,
    );
    let float32Array = new Float32Array(TraxMixer.BUFFER_LENGTH);
    let readCount;
    for (; (readCount = traxMixer.read(float32Array, false)) > 0;)
      for (let j = 0; j < readCount; j++) {
        byteArray.writeFloat(float32Array[j]);
        byteArray.writeFloat(float32Array[j]);
      }
    byteArray.position = 0;
    return { bytes: byteArray, samples: Math.max(0, endSamples - this._positionSamples) };
  }
  onSoundComplete = __name((event) => {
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
