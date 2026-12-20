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
  constructor(e, t, username, figure, rawValue, o, d, c, level, l, textConnection) {
    this._rank = e | 0;
    this._userId = t | 0;
    this._username = username;
    this._figure = figure;
    this._rawValue = rawValue;
    this._creationTime = Number(o);
    this._lastUpdateTime = Number(d);
    this._levelAvailable = !!c;
    this._level = level;
    this._textConnectionAvailable = !!l;
    this._textConnection = textConnection;
  }
  static fromMessage(wrapper) {
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    let s = wrapper.readString();
    let o = wrapper.readString();
    let d = wrapper.readLong();
    let c = wrapper.readLong();
    let f = wrapper.readBoolean();
    let l = f ? wrapper.readString() : null;
    let b = wrapper.readBoolean();
    let _ = b ? wrapper.readString() : null;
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
