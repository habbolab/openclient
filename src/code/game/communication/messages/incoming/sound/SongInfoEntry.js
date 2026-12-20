var SongInfoEntry = class extends PlayListEntry {
  static {
    __name(this, "SongInfoEntry");
  }
  _songData;
  constructor(songId, songLength, songName, creator, songData) {
    super(songId, songLength, songName, creator);
    this._songData = songData;
  }
  get data() {
    return this._songData;
  }
};
