var SnowmanObjectiveWaveEvent = class extends SnowWarGameEvent {
  constructor(t, r, a) {
    super();
    this._snowmanObjective = t;
    this._currentWave = r;
    this._waveEnemyCount = a;
  }
  static {
    __name(this, "SnowmanObjectiveWaveEvent");
  }
  apply(t) {
    let r = this._snowmanObjective?.currentWave;
    this._snowmanObjective?.startWave(this._currentWave, this._waveEnemyCount);
    if (this._snowmanObjective?.currentWave !== r && t instanceof SnowWarGameStage) {
      t.removeDefeatedBots();
    }
  }
  dispose() {
    super.dispose();
    this._snowmanObjective = null;
  }
};
