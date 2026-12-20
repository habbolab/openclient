var UniqueIDMessageComposer = class {
  static {
    __name(this, "UniqueIDMessageComposer");
  }
  _machineID;
  _fingerprint;
  _flashVersion;
  constructor(machineID, fingerprint, flashVersion) {
    this._machineID = machineID;
    this._fingerprint = fingerprint;
    this._flashVersion = flashVersion;
  }
  dispose() {}
  getMessageArray() {
    return [this._machineID, this._fingerprint, this._flashVersion];
  }
};
