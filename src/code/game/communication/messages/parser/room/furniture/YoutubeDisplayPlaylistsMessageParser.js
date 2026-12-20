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
  parse(wrapper) {
    this._furniId = wrapper.readInteger();
    let count = wrapper.readInteger();
    this._playlists = [];
    for (let i = 0; i < count; i++) {
      let playlistId = wrapper.readString();
      let title = wrapper.readString();
      let description = wrapper.readString();
      this._playlists.push(new YoutubeDisplayPlaylist(playlistId, title, description));
    }
    this._selectedPlaylistId = wrapper.readString();
    return true;
  }
};
