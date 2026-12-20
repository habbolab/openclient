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
  constructor(
    rank,
    userId,
    username,
    figure,
    rawValue,
    creationTime,
    lastUpdateTime,
    levelAvailable,
    level,
    textConnectionAvailable,
    textConnection,
  ) {
    this._rank = rank | 0;
    this._userId = userId | 0;
    this._username = username;
    this._figure = figure;
    this._rawValue = rawValue;
    this._creationTime = Number(creationTime);
    this._lastUpdateTime = Number(lastUpdateTime);
    this._levelAvailable = !!levelAvailable;
    this._level = level;
    this._textConnectionAvailable = !!textConnectionAvailable;
    this._textConnection = textConnection;
  }
  static fromMessage(wrapper) {
    let rank = wrapper.readInteger();
    let userId = wrapper.readInteger();
    let username = wrapper.readString();
    let figure = wrapper.readString();
    let rawValue = wrapper.readString();
    let creationTime = wrapper.readLong();
    let lastUpdateTime = wrapper.readLong();
    let levelAvailable = wrapper.readBoolean();
    let level = levelAvailable ? wrapper.readString() : null;
    let textConnectionAvailable = wrapper.readBoolean();
    let textConnection = textConnectionAvailable ? wrapper.readString() : null;
    return new VariableLeaderboardRowData(
      rank,
      userId,
      username,
      figure,
      rawValue,
      creationTime,
      lastUpdateTime,
      levelAvailable,
      level,
      textConnectionAvailable,
      textConnection,
    );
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
