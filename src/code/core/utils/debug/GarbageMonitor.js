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
    return this._entries.map((e) => e.label);
  }
  dispose() {
    if (!this._disposed) {
      this._entries = [];
      this._disposed = true;
    }
  }
  insert(e, t = null) {
    this._entries.push({ label: t ?? e.toString(), ref: new WeakRef(e) });
  }
  compact() {
    this._entries = this._entries.filter((e) => e.ref.deref() != null);
  }
};
