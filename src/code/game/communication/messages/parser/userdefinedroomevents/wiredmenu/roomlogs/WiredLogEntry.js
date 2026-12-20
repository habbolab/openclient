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
  constructor(wrapper) {
    this._id = wrapper.readLong();
    this._logLevel = wrapper.readByte();
    this._logSource = wrapper.readByte();
    this._logMessage = wrapper.readString();
    this._timestamp = wrapper.readLong();
    this._timestampStr = wrapper.readString();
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
