var GarbageMonitor = class {
  static {
    __name(this, "GarbageMonitor");
  }
  _disposed = false;
  _entries = [];
  get disposed() {
    return this._disposed;
  }
  get list() {
    this.compact();
    return this._entries.map((entry) => entry.label);
  }
  dispose() {
    if (!this._disposed) {
      this._entries = [];
      this._disposed = true;
    }
  }
  insert(target, label = null) {
    this._entries.push({ label: label ?? target.toString(), ref: new WeakRef(target) });
  }
  compact() {
    this._entries = this._entries.filter((entry) => entry.ref.deref() != null);
  }
};
