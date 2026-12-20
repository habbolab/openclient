var HumanLeftGameEvent = class extends SnowWarGameEvent {
  constructor(human) {
    super();
    this._human = human;
  }
  static {
    __name(this, "HumanLeftGameEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(synchronizedGameStage) {
    if (this._human != null) {
      synchronizedGameStage.putGameObjectOnDeleteList(this._human);
      this._human.onRemove();
    }
  }
};
