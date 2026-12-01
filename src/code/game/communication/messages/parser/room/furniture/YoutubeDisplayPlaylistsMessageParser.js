var YoutubeDisplayPlaylistsMessageParser = class {
  static {
    __name(this, "YoutubeDisplayPlaylistsMessageParser");
  }
  _furniId = 0;
  _playlists = null;
  _selectedPlaylistId = "";
  get furniId() {
    return this._furniId;
  }
  get playlists() {
    return this._playlists;
  }
  get selectedPlaylistId() {
    return this._selectedPlaylistId;
  }
  flush() {
    this._playlists = null;
    return true;
  }
  parse(e) {
    this._furniId = e.readInteger();
    let t = e.readInteger();
    this._playlists = [];
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readString();
      let o = e.readString();
      this._playlists.push(new YoutubeDisplayPlaylist(a, s, o));
    }
    this._selectedPlaylistId = e.readString();
    return true;
  }
};
