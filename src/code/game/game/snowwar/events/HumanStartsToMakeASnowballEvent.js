var HumanStartsToMakeASnowballEvent = class extends SnowWarGameEvent {
  constructor(human) {
    super();
    this._human = human;
  }
  static {
    __name(this, "HumanStartsToMakeASnowballEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(synchronizedGameStage) {
    this._human?.startMakingSnowball();
  }
  get human() {
    return this._human;
  }
};
