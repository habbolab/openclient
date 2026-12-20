var SongInfoReceivedEvent = class extends FlashEvent {
  constructor(type, id, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._id = id;
  }
  static {
    __name(this, "SongInfoReceivedEvent");
  }
  static TRAX_SONG_INFO_RECEIVED = "SIR_TRAX_SONG_INFO_RECEIVED";
  get id() {
    return this._id;
  }
};
