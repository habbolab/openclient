var YoutubeDisplayVideoMessageParser = class {
  static {
    __name(this, "YoutubeDisplayVideoMessageParser");
  }
  _furniId = 0;
  _videoId = "";
  _startAtSeconds = 0;
  _endAtSeconds = 0;
  _state = 0;
  get furniId() {
    return this._furniId;
  }
  get videoId() {
    return this._videoId;
  }
  get startAtSeconds() {
    return this._startAtSeconds;
  }
  get endAtSeconds() {
    return this._endAtSeconds;
  }
  get state() {
    return this._state;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._furniId = wrapper.readInteger();
    this._videoId = wrapper.readString();
    this._startAtSeconds = wrapper.readInteger();
    this._endAtSeconds = wrapper.readInteger();
    this._state = wrapper.readInteger();
    return true;
  }
};
