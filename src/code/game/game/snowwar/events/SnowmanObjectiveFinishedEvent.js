var SnowmanObjectiveFinishedEvent = class extends SnowWarGameEvent {
  constructor(t, r) {
    super();
    this._snowmanObjective = t;
    this._outcome = r;
  }
  static {
    __name(this, "SnowmanObjectiveFinishedEvent");
  }
  apply(t) {
    this._snowmanObjective?.finish(this._outcome);
  }
  dispose() {
    super.dispose();
    this._snowmanObjective = null;
  }
};
