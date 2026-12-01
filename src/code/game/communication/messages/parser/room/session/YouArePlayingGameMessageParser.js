var YouArePlayingGameMessageParser = class {
  static {
    __name(this, "YouArePlayingGameMessageParser");
  }
  _isPlaying = false;
  get isPlaying() {
    return this._isPlaying;
  }
  flush() {
    this._isPlaying = false;
    return true;
  }
  parse(e) {
    this._isPlaying = e.readBoolean();
    return true;
  }
};
