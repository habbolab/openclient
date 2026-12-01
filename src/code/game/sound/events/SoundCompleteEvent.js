var SoundCompleteEvent = class extends FlashEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this._id = r;
  }
  static {
    __name(this, "SoundCompleteEvent");
  }
  static TRAX_SONG_COMPLETE = "SCE_TRAX_SONG_COMPLETE";
  get id() {
    return this._id;
  }
};
