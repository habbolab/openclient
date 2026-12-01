var GetGuildEditorDataMessageComposer = class {
  static {
    __name(this, "GetGuildEditorDataMessageComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
