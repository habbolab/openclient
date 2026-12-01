var CommandConfiguration = class {
  static {
    __name(this, "CommandConfiguration");
  }
  _allCommandIds;
  _enabledCommands = new Map();
  constructor(e, t) {
    this._allCommandIds = e;
    for (let r of t) this._enabledCommands.set(r, true);
  }
  get allCommandIds() {
    return this._allCommandIds;
  }
  isEnabled(e) {
    return this._enabledCommands.has(e);
  }
};
