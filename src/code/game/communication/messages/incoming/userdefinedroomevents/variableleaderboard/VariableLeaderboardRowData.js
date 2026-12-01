var VariableLeaderboardRowData = class VariableLeaderboardRowData {
  static {
    __name(this, "VariableLeaderboardRowData");
  }
  _rank;
  _userId;
  _username;
  _figure;
  _rawValue;
  _creationTime;
  _lastUpdateTime;
  _levelAvailable;
  _level;
  _textConnectionAvailable;
  _textConnection;
  constructor(e, t, r, a, s, o, d, c, f, l, b) {
    this._rank = e | 0;
    this._userId = t | 0;
    this._username = r;
    this._figure = a;
    this._rawValue = s;
    this._creationTime = Number(o);
    this._lastUpdateTime = Number(d);
    this._levelAvailable = !!c;
    this._level = f;
    this._textConnectionAvailable = !!l;
    this._textConnection = b;
  }
  static fromMessage(e) {
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readString();
    let s = e.readString();
    let o = e.readString();
    let d = e.readLong();
    let c = e.readLong();
    let f = e.readBoolean();
    let l = f ? e.readString() : null;
    let b = e.readBoolean();
    let _ = b ? e.readString() : null;
    return new VariableLeaderboardRowData(t, r, a, s, o, d, c, f, l, b, _);
  }
  get rank() {
    return this._rank;
  }
  get userId() {
    return this._userId;
  }
  get username() {
    return this._username;
  }
  get figure() {
    return this._figure;
  }
  get rawValue() {
    return this._rawValue;
  }
  get creationTime() {
    return this._creationTime;
  }
  get lastUpdateTime() {
    return this._lastUpdateTime;
  }
  get levelAvailable() {
    return this._levelAvailable;
  }
  get level() {
    return this._level;
  }
  get textConnectionAvailable() {
    return this._textConnectionAvailable;
  }
  get textConnection() {
    return this._textConnection;
  }
};
