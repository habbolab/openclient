var VariableFxVisualizationManager = class {
  static {
    __name(this, "VariableFxVisualizationManager");
  }
  _configs = new HabboMap();
  _configUpdateIds = new HabboMap();
  _updateId = 0;
  _disposed = false;
  upsertConfig(configId, variableFxConfigData) {
    let config = this.getConfig(configId);
    let updateId = ++this._updateId;
    if (config != null && config !== variableFxConfigData) {
      this.disposeConfig(config);
    }
    if (this._configs.hasKey(configId)) {
      this._configs.replace(configId, variableFxConfigData);
    } else {
      this._configs.add(configId, variableFxConfigData);
    }
    if (this._configUpdateIds.hasKey(configId)) {
      this._configUpdateIds.replace(configId, updateId);
    } else {
      this._configUpdateIds.add(configId, updateId);
    }
  }
  removeConfig(configId) {
    let config = this._configs.remove(configId);
    if (config != null) {
      this.disposeConfig(config);
      this._configUpdateIds.remove(configId);
      this._updateId++;
    }
  }
  getConfig(configId) {
    return this._configs.getValue(configId) ?? null;
  }
  getConfigUpdateId(configId) {
    return Number(this._configUpdateIds.getValue(configId)) | 0;
  }
  clear() {
    if (this._configs.length > 0) {
      this._updateId++;
    }
    for (let config of this._configs.getValues()) this.disposeConfig(config);
    this._configs.reset();
    this._configUpdateIds.reset();
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this._configs.dispose();
      this._configs = null;
      this._configUpdateIds.dispose();
      this._configUpdateIds = null;
      this._disposed = true;
    }
  }
  get updateId() {
    return this._updateId;
  }
  get disposed() {
    return this._disposed;
  }
  disposeConfig(variableFxConfigData) {
    VariableFxConfigRendererPrebake.disposeConfigPrebake(variableFxConfigData);
  }
};
