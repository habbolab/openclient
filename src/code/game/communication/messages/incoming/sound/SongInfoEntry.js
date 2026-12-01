var SongInfoEntry = class extends PlayListEntry {
  static {
    __name(this, "SongInfoEntry");
  }
  _songData;
  constructor(e, t, r, a, s) {
    super(e, t, r, a);
    this._songData = s;
  }
  get data() {
    return this._songData;
  }
};
