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
  constructor(songId, startPos, playLength, fadeInSeconds = 2, fadeOutSeconds = 1) {
    this._songId = songId;
    this._startPos = startPos;
    this._playLength = playLength;
    this._fadeInSeconds = fadeInSeconds;
    this._fadeOutSeconds = fadeOutSeconds;
    this._playRequestTime = getTimer();
  }
};
