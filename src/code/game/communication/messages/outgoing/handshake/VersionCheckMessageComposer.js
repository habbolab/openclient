var VersionCheckMessageComposer = class {
  static {
    __name(this, "VersionCheckMessageComposer");
  }
  _versionId;
  _clientUrl;
  _variablesUrl;
  constructor(e, t, r) {
    this._versionId = e;
    this._clientUrl = t;
    this._variablesUrl = r;
  }
  dispose() {}
  getMessageArray() {
    return [this._versionId, this._clientUrl, this._variablesUrl];
  }
};
