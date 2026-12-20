var VariableFxLogicManager = class {
  static {
    __name(this, "VariableFxLogicManager");
  }
  _configs = new HabboMap();
  _updateId = 0;
  _disposed = false;
  upsertConfig(variableFxLogicConfig) {
    variableFxLogicConfig.updateId = ++this._updateId;
    if (this._configs.hasKey(variableFxLogicConfig.configId)) {
      this._configs.replace(variableFxLogicConfig.configId, variableFxLogicConfig);
    } else {
      this._configs.add(variableFxLogicConfig.configId, variableFxLogicConfig);
    }
  }
  getConfig(configId) {
    return this._configs.getValue(configId) ?? null;
  }
  removeConfig(configId) {
    if (this._configs.remove(configId) != null) {
      this._updateId++;
    }
  }
  clear() {
    if (this._configs.length > 0) {
      this._updateId++;
    }
    this._configs.reset();
  }
  get updateId() {
    return this._updateId;
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this._configs.dispose();
      this._configs = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
