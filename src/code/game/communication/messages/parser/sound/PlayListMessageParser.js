var PlayListMessageParser = class {
  static {
    __name(this, "PlayListMessageParser");
  }
  _furniId = -1;
  _playList = -1;
  _songEntries = [];
  get furniId() {
    return this._furniId;
  }
  get synchronizationCount() {
    return this._playList;
  }
  get playList() {
    return this._songEntries;
  }
  flush() {
    this._furniId = -1;
    this._playList = -1;
    this._songEntries = [];
    return true;
  }
  parse(wrapper) {
    this._playList = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let songId = wrapper.readInteger();
      let songLength = wrapper.readInteger();
      let songName = wrapper.readString();
      let creator = wrapper.readString();
      this._songEntries.push(new PlayListEntry(songId, songLength, songName, creator));
    }
    this._furniId = wrapper.bytesAvailable >= 4 ? wrapper.readInteger() : -1;
    return true;
  }
};
