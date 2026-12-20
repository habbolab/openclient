var WiredSetPreferencesMessageComposer = class {
  static {
    __name(this, "WiredSetPreferencesMessageComposer");
  }
  _data = [];
  constructor(wiredMenuButton, wiredInspectButton, playTestMode, wiredWhisperDisabled, uiStyle) {
    this._data.push(wiredMenuButton);
    this._data.push(wiredInspectButton);
    this._data.push(playTestMode);
    this._data.push(0);
    this._data.push(false);
    this._data.push(wiredWhisperDisabled);
    this._data.push(uiStyle);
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
