var DeferredGameEventsEvent = class extends SnowWarGameEvent {
  constructor(resolve) {
    super();
    this._resolve = resolve;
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
