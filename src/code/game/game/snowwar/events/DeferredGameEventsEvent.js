var DeferredGameEventsEvent = class extends SnowWarGameEvent {
  constructor(resolve) {
    super();
    this._resolve = resolve;
  }
  static {
    __name(this, "DeferredGameEventsEvent");
  }
  apply(synchronizedGameStage) {
    for (let gameEvent of this._resolve?.() ?? []) gameEvent?.apply(synchronizedGameStage);
  }
  dispose() {
    super.dispose();
    this._resolve = null;
  }
};
