var WiredLogEntry = class {
  static {
    __name(this, "WiredLogEntry");
  }
  _id;
  _logLevel;
  _logMessage;
  _logSource;
  _timestamp;
  _timestampStr;
  constructor(e) {
    this._id = e.readLong();
    this._logLevel = e.readByte();
    this._logSource = e.readByte();
    this._logMessage = e.readString();
    this._timestamp = e.readLong();
    this._timestampStr = e.readString();
  }
  get id() {
    return this._id;
  }
  get logLevel() {
    return this._logLevel;
  }
  get logSource() {
    return this._logSource;
  }
  get logMessage() {
    return this._logMessage;
  }
  get timestamp() {
    return this._timestamp;
  }
  get timestampStr() {
    return this._timestampStr;
  }
};
