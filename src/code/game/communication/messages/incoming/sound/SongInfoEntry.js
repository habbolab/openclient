var SongInfoEntry = class extends PlayListEntry {
  static {
    __name(this, "SongInfoEntry");
  }
  _songData;
  constructor(e, t, r, a, songData) {
    super(e, t, r, a);
    this._songData = songData;
  }
  get data() {
    return this._songData;
  }
};
