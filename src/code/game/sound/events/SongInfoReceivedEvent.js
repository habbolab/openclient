var SongInfoReceivedEvent = class extends FlashEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this._id = r;
  }
  static {
    __name(this, "SongInfoReceivedEvent");
  }
  static TRAX_SONG_INFO_RECEIVED = "SIR_TRAX_SONG_INFO_RECEIVED";
  get id() {
    return this._id;
  }
};
