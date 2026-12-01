var VariableFxLogicManager = class {
  static {
    __name(this, "VariableFxLogicManager");
  }
  _configs = new HabboMap();
  _updateId = 0;
  _disposed = false;
  upsertConfig(e) {
    e.updateId = ++this._updateId;
    if (this._configs.hasKey(e.configId)) {
      this._configs.replace(e.configId, e);
    } else {
      this._configs.add(e.configId, e);
    }
  }
  getConfig(e) {
    return this._configs.getValue(e) ?? null;
  }
  removeConfig(e) {
    if (this._configs.remove(e) != null) {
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
