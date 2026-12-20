var CommandConfiguration = class {
  static {
    __name(this, "CommandConfiguration");
  }
  _allCommandIds;
  _enabledCommands = new Map();
  constructor(allCommandIds, enabledCommandIds) {
    this._allCommandIds = allCommandIds;
    for (let commandId of enabledCommandIds) this._enabledCommands.set(commandId, true);
  }
  get allCommandIds() {
    return this._allCommandIds;
  }
  isEnabled(commandId) {
    return this._enabledCommands.has(commandId);
  }
};
