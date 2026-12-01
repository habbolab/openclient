var SnowmanWaveEventData = class extends SnowWarGameEventData {
  static {
    __name(this, "SnowmanWaveEventData");
  }
  _snowmanGameObjectId = 0;
  _currentWave = 0;
  _waveEnemyCount = 0;
  get snowmanGameObjectId() {
    return this._snowmanGameObjectId;
  }
  get currentWave() {
    return this._currentWave;
  }
  get waveEnemyCount() {
    return this._waveEnemyCount;
  }
  parse(e) {
    this._snowmanGameObjectId = e.readInteger();
    this._currentWave = e.readInteger();
    this._waveEnemyCount = e.readInteger();
  }
};
SnowWarGameEventData.register(SnowWarGameEventData.SNOWMAN_WAVE, SnowmanWaveEventData);
