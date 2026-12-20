var NowPlayingEvent = class extends FlashEvent {
  constructor(type, priority, id, position, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._priority = priority;
    this._id = id;
    this._position = position;
  }
  static {
    __name(this, "NowPlayingEvent");
  }
  static USER_PLAY_SONG = "NPE_USER_PLAY_SONG";
  static USER_STOP_SONG = "NPW_USER_STOP_SONG";
  static NOW_PLAYING_SONG_CHANGED = "NPE_SONG_CHANGED";
  get id() {
    return this._id;
  }
  get position() {
    return this._position;
  }
  get priority() {
    return this._priority;
  }
};
