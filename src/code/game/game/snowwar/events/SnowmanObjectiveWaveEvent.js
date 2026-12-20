var SnowmanObjectiveWaveEvent = class extends SnowWarGameEvent {
  constructor(snowmanObjective, currentWave, waveEnemyCount) {
    super();
    this._snowmanObjective = snowmanObjective;
    this._currentWave = currentWave;
    this._waveEnemyCount = waveEnemyCount;
  }
  static {
    __name(this, "SnowmanObjectiveWaveEvent");
  }
  apply(synchronizedGameStage) {
    let currentWave = this._snowmanObjective?.currentWave;
    this._snowmanObjective?.startWave(this._currentWave, this._waveEnemyCount);
    if (this._snowmanObjective?.currentWave !== currentWave && synchronizedGameStage instanceof SnowWarGameStage) {
      synchronizedGameStage.removeDefeatedBots();
    }
  }
  dispose() {
    super.dispose();
    this._snowmanObjective = null;
  }
};
