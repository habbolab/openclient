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
  _r7f84fa26492cc4 = null;
  _dragRotationStartTime = 0;
  _isFinished = false;
  get _r13709688675602() {
    return this._dragRotationStartTime;
  }
  start(onSampleData) {
    if (!this._isFinished) {
      this.onSampleData = onSampleData;
      this.play();
    }
  }
  play(startTimeSeconds = 0) {
    return this._isFinished || this.onSampleData == null || this._r7f84fa26492cc4 != null
      ? false
      : ((this._r7f84fa26492cc4 = this.onSampleData.play(startTimeSeconds * 1e3, 0, new SoundTransform(this._volume))),
        this._r7f84fa26492cc4 == null
          ? ((this._isFinished = true), false)
          : ((this._dragRotationStartTime = getTimer() | 0),
            this._r7f84fa26492cc4.addEventListener(FlashEvent.COMPLETE, this.onComplete),
            true));
  }
  stop() {
    if (this._r7f84fa26492cc4 != null) {
      this._r7f84fa26492cc4.removeEventListener(FlashEvent.COMPLETE, this.onComplete);
      this._r7f84fa26492cc4.stop();
      this._r7f84fa26492cc4 = null;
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
    if (this._r7f84fa26492cc4 != null) {
      this._r7f84fa26492cc4.soundTransform = new SoundTransform(volume);
    }
  }
  get position() {
    return (this._r7f84fa26492cc4?.position ?? 0) / 1e3;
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
