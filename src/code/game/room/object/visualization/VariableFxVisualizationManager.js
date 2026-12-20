var VariableFxVisualizationManager = class {
  static {
    __name(this, "VariableFxVisualizationManager");
  }
  _configs = new HabboMap();
  _configUpdateIds = new HabboMap();
  _updateId = 0;
  _disposed = false;
  upsertConfig(e, variableFxConfigData) {
    let config = this.getConfig(e);
    let a = ++this._updateId;
    if (config != null && config !== variableFxConfigData) {
      this.disposeConfig(config);
    }
    if (this._configs.hasKey(e)) {
      this._configs.replace(e, variableFxConfigData);
    } else {
      this._configs.add(e, variableFxConfigData);
    }
    if (this._configUpdateIds.hasKey(e)) {
      this._configUpdateIds.replace(e, a);
    } else {
      this._configUpdateIds.add(e, a);
    }
  }
  removeConfig(e) {
    let t = this._configs.remove(e);
    if (t != null) {
      this.disposeConfig(t);
      this._configUpdateIds.remove(e);
      this._updateId++;
    }
  }
  getConfig(e) {
    return this._configs.getValue(e) ?? null;
  }
  getConfigUpdateId(e) {
    return Number(this._configUpdateIds.getValue(e)) | 0;
  }
  clear() {
    if (this._configs.length > 0) {
      this._updateId++;
    }
    for (let e of this._configs.getValues()) this.disposeConfig(e);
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
