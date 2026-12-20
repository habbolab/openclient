var PlayListEntry = class {
  static {
    __name(this, "PlayListEntry");
  }
  _songId;
  _songLength;
  _songName;
  _creator;
  _startPlayHeadPos = 0;
  constructor(songId, songLength, songName, creator) {
    this._songId = songId;
    this._songLength = songLength;
    this._songName = songName;
    this._creator = creator;
  }
  get id() {
    return this._songId;
  }
  get length() {
    return this._songLength;
  }
  get name() {
    return this._songName;
  }
  get creator() {
    return this._creator;
  }
  get startPlayHeadPos() {
    return this._startPlayHeadPos;
  }
  set startPlayHeadPos(startPlayHeadPos) {
    this._startPlayHeadPos = startPlayHeadPos;
  }
};
