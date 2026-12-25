var TraxSampleSound = class {
  constructor(sampleId, roomId, volume) {
    this.sampleId = sampleId;
    this.roomId = roomId;
    this._volume = volume;
  }
  static {
    __name(this, "TraxSampleSound");
  }
  onSampleData = null;
  _playingSoundChannel = null;
  _dragRotationStartTime = 0;
  _isFinished = false;
  get playStartTime() {
    return this._dragRotationStartTime;
  }
  start(onSampleData) {
    if (!this._isFinished) {
      this.onSampleData = onSampleData;
      this.play();
    }
  }
  play(startTimeSeconds = 0) {
    return this._isFinished || this.onSampleData == null || this._playingSoundChannel != null
      ? false
      : ((this._playingSoundChannel = this.onSampleData.play(
          startTimeSeconds * 1e3,
          0,
          new SoundTransform(this._volume),
        )),
        this._playingSoundChannel == null
          ? ((this._isFinished = true), false)
          : ((this._dragRotationStartTime = getTimer() | 0),
            this._playingSoundChannel.addEventListener(FlashEvent.COMPLETE, this.onComplete),
            true));
  }
  stop() {
    if (this._playingSoundChannel != null) {
      this._playingSoundChannel.removeEventListener(FlashEvent.COMPLETE, this.onComplete);
      this._playingSoundChannel.stop();
      this._playingSoundChannel = null;
    }
    this._isFinished = true;
    this.onSampleData = null;
    return true;
  }
  onComplete = __name(() => {
    this.stop();
  }, "onComplete");
  get volume() {
    return this._volume;
  }
  set volume(volume) {
    this._volume = volume;
    if (this._playingSoundChannel != null) {
      this._playingSoundChannel.soundTransform = new SoundTransform(volume);
    }
  }
  get position() {
    return (this._playingSoundChannel?.position ?? 0) / 1e3;
  }
  set position(position) {}
  get length() {
    return (this.onSampleData?.length ?? 0) / 1e3;
  }
  get ready() {
    return this.onSampleData != null;
  }
  get finished() {
    return this._isFinished;
  }
  get fadeInSeconds() {
    return 0;
  }
  set fadeInSeconds(fadeInSeconds) {}
  get fadeOutSeconds() {
    return 0;
  }
  set fadeOutSeconds(fadeOutSeconds) {}
};
