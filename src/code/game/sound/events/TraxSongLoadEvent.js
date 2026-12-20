var TraxSongLoadEvent = class extends FlashEvent {
  constructor(type, id, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._id = id;
  }
  static {
    __name(this, "TraxSongLoadEvent");
  }
  static TRAX_LOAD_COMPLETE = "TSLE_TRAX_LOAD_COMPLETE";
  static TRAX_LOAD_FAILED = "TSLE_TRAX_LOAD_FAILED";
  get id() {
    return this._id;
  }
};
