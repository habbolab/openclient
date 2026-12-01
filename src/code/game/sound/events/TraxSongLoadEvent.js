var TraxSongLoadEvent = class extends FlashEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this._id = r;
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
