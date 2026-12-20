var SoundCompleteEvent = class extends FlashEvent {
  constructor(type, id, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._id = id;
  }
  static {
    __name(this, "SoundCompleteEvent");
  }
  static TRAX_SONG_COMPLETE = "SCE_TRAX_SONG_COMPLETE";
  get id() {
    return this._id;
  }
};
