var DeferredGameEventsEvent = class extends SnowWarGameEvent {
  constructor(t) {
    super();
    this._resolve = t;
  }
  static {
    __name(this, "DeferredGameEventsEvent");
  }
  apply(t) {
    for (let r of this._resolve?.() ?? []) r?.apply(t);
  }
  dispose() {
    super.dispose();
    this._resolve = null;
  }
};
