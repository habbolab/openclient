var VersionCheckMessageComposer = class {
  static {
    __name(this, "VersionCheckMessageComposer");
  }
  _versionId;
  _clientUrl;
  _variablesUrl;
  constructor(versionId, clientUrl, variablesUrl) {
    this._versionId = versionId;
    this._clientUrl = clientUrl;
    this._variablesUrl = variablesUrl;
  }
  dispose() {}
  getMessageArray() {
    return [this._versionId, this._clientUrl, this._variablesUrl];
  }
};
