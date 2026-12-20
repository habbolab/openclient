var CommandConfiguration = class {
  static {
    __name(this, "CommandConfiguration");
  }
  _allCommandIds;
  _enabledCommands = new Map();
  constructor(allCommandIds, t) {
    this._allCommandIds = allCommandIds;
    for (let r of t) this._enabledCommands.set(r, true);
  }
  get allCommandIds() {
    return this._allCommandIds;
  }
  isEnabled(e) {
    return this._enabledCommands.has(e);
  }
};
