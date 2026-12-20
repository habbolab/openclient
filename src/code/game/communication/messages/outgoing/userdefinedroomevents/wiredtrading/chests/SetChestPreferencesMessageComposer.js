var SetChestPreferencesMessageComposer = class {
  static {
    __name(this, "SetChestPreferencesMessageComposer");
  }
  _data = [];
  constructor(
    chestId,
    name,
    description,
    everyoneCanOpen,
    everyoneCanDonate,
    stateControlMode,
    previewMode,
    previewAmount,
    wiredEnabled,
  ) {
    this._data.push(chestId);
    this._data.push(name);
    this._data.push(description);
    this._data.push(everyoneCanOpen);
    this._data.push(everyoneCanDonate);
    this._data.push(stateControlMode);
    this._data.push(previewMode);
    this._data.push(previewAmount);
    this._data.push(wiredEnabled);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
