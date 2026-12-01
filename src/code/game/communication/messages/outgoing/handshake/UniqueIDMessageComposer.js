var UniqueIDMessageComposer = class {
  static {
    __name(this, "UniqueIDMessageComposer");
  }
  _machineID;
  _fingerprint;
  _flashVersion;
  constructor(e, t, r) {
    this._machineID = e;
    this._fingerprint = t;
    this._flashVersion = r;
  }
  dispose() {}
  getMessageArray() {
    return [this._machineID, this._fingerprint, this._flashVersion];
  }
};
