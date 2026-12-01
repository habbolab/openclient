var PlayListEntry = class {
  static {
    __name(this, "PlayListEntry");
  }
  _songId;
  _songLength;
  _songName;
  _creator;
  _startPlayHeadPos = 0;
  constructor(e, t, r, a) {
    this._songId = e;
    this._songLength = t;
    this._songName = r;
    this._creator = a;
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
  set startPlayHeadPos(e) {
    this._startPlayHeadPos = e;
  }
};
