var _i932c82a8165b7f = class {
  constructor(e, t, r) {
    this.sampleId = e;
    this.roomId = t;
    this._volume = r;
  }
  static {
    __name(this, "_i932c82a8165b7f");
  }
  onSampleData = null;
  _r7f84fa26492cc4 = null;
  _dragRotationStartTime = 0;
  _isFinished = false;
  get _r13709688675602() {
    return this._dragRotationStartTime;
  }
  start(e) {
    if (!this._isFinished) {
      this.onSampleData = e;
      this.play();
    }
  }
  play(e = 0) {
    return this._isFinished || this.onSampleData == null || this._r7f84fa26492cc4 != null
      ? false
      : ((this._r7f84fa26492cc4 = this.onSampleData.play(e * 1e3, 0, new SoundTransform(this._volume))),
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
  set volume(e) {
    this._volume = e;
    if (this._r7f84fa26492cc4 != null) {
      this._r7f84fa26492cc4.soundTransform = new SoundTransform(e);
    }
  }
  get position() {
    return (this._r7f84fa26492cc4?.position ?? 0) / 1e3;
  }
  set position(e) {}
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
  set fadeInSeconds(e) {}
  get fadeOutSeconds() {
    return 0;
  }
  set fadeOutSeconds(e) {}
};
