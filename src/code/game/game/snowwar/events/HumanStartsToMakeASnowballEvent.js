var HumanStartsToMakeASnowballEvent = class extends SnowWarGameEvent {
  constructor(t) {
    super();
    this._human = t;
  }
  static {
    __name(this, "HumanStartsToMakeASnowballEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(t) {
    this._human?.startMakingSnowball();
  }
  get human() {
    return this._human;
  }
};
