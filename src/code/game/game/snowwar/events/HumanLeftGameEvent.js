var HumanLeftGameEvent = class extends SnowWarGameEvent {
  constructor(t) {
    super();
    this._human = t;
  }
  static {
    __name(this, "HumanLeftGameEvent");
  }
  dispose() {
    super.dispose();
    this._human = null;
  }
  apply(t) {
    if (this._human != null) {
      t.putGameObjectOnDeleteList(this._human);
      this._human.onRemove();
    }
  }
};
