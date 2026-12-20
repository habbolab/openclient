var Game2PlayerData = class {
  static {
    __name(this, "Game2PlayerData");
  }
  _referenceId = 0;
  _userName = null;
  _figureString = null;
  _gender = "";
  _teamId = 0;
  _previewerDisposed = false;
  dispose() {
    this._userName = null;
    this._figureString = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  parse(wrapper) {
    this._referenceId = wrapper.readInteger();
    this._userName = wrapper.readString();
    this._figureString = wrapper.readString();
    this._gender = wrapper.readString();
    this._teamId = wrapper.readInteger();
  }
  toString() {
    return `[Game Player] ${this._referenceId}: ${this._userName}`;
  }
  get referenceId() {
    return this._referenceId;
  }
  get userName() {
    return this._userName ?? "";
  }
  get figureString() {
    return this._figureString ?? "";
  }
  get gender() {
    return this._gender;
  }
  get teamId() {
    return this._teamId;
  }
  get previewerDisposed() {
    return this._previewerDisposed;
  }
};
