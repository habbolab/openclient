var SnowmanObjectiveFinishedEvent = class extends SnowWarGameEvent {
  constructor(snowmanObjective, outcome) {
    super();
    this._snowmanObjective = snowmanObjective;
    this._outcome = outcome;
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
