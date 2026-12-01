var NowPlayingMessageParser = class {
  static {
    __name(this, "NowPlayingMessageParser");
  }
  _currentSongId = -1;
  _currentPosition = -1;
  _nextSongId = -1;
  _nextPosition = -1;
  _syncCount = -1;
  get currentSongId() {
    return this._currentSongId;
  }
  get currentPosition() {
    return this._currentPosition;
  }
  get nextSongId() {
    return this._nextSongId;
  }
  get nextPosition() {
    return this._nextPosition;
  }
  get syncCount() {
    return this._syncCount;
  }
  flush() {
    this._currentSongId = -1;
    this._currentPosition = -1;
    this._nextSongId = -1;
    this._nextPosition = -1;
    this._syncCount = -1;
    return true;
  }
  parse(e) {
    this._currentSongId = e.readInteger();
    this._currentPosition = e.readInteger();
    this._nextSongId = e.readInteger();
    this._nextPosition = e.readInteger();
    this._syncCount = e.readInteger();
    return true;
  }
};
