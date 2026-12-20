var SetYoutubeDisplayPlaylistMessageComposer = class {
  static {
    __name(this, "SetYoutubeDisplayPlaylistMessageComposer");
  }
  _data;
  constructor(furniId, playlistId) {
    this._data = [furniId, playlistId];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
