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
  parse(wrapper) {
    this._currentSongId = wrapper.readInteger();
    this._currentPosition = wrapper.readInteger();
    this._nextSongId = wrapper.readInteger();
    this._nextPosition = wrapper.readInteger();
    this._syncCount = wrapper.readInteger();
    return true;
  }
};
