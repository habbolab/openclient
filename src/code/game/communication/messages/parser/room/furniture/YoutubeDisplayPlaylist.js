var YoutubeDisplayPlaylist = class {
  static {
    __name(this, "YoutubeDisplayPlaylist");
  }
  _playlistId;
  _title;
  _description;
  constructor(playlistId, title, description) {
    this._playlistId = playlistId;
    this._title = title;
    this._description = description;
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
