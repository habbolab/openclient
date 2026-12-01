var SongStartRequestData = class {
  static {
    __name(this, "SongStartRequestData");
  }
  _songId;
  _startPos;
  _playLength;
  _playRequestTime;
  _fadeInSeconds;
  _fadeOutSeconds;
  get songId() {
    return this._songId;
  }
  get startPos() {
    return this._startPos < 0 ? 0 : this._startPos + (getTimer() - this._playRequestTime) / 1e3;
  }
  get playLength() {
    return this._playLength;
  }
  get fadeInSeconds() {
    return this._fadeInSeconds;
  }
  get fadeOutSeconds() {
    return this._fadeOutSeconds;
  }
  constructor(e, t, r, a = 2, s = 1) {
    this._songId = e;
    this._startPos = t;
    this._playLength = r;
    this._fadeInSeconds = a;
    this._fadeOutSeconds = s;
    this._playRequestTime = getTimer();
  }
};
