var YoutubeDisplayPlaylist = class {
  static {
    __name(this, "YoutubeDisplayPlaylist");
  }
  _playlistId;
  _title;
  _description;
  constructor(e, t, r) {
    this._playlistId = e;
    this._title = t;
    this._description = r;
  }
  get playlistId() {
    return this._playlistId;
  }
  get title() {
    return this._title;
  }
  get description() {
    return this._description;
  }
};
