var Game2SnowWarGameStats = class {
  static {
    __name(this, "Game2SnowWarGameStats");
  }
  _playerWithMostKills;
  _playerWithMostHits;
  constructor(e) {
    this._playerWithMostKills = e.readInteger();
    this._playerWithMostHits = e.readInteger();
  }
  get playerWithMostKills() {
    return this._playerWithMostKills;
  }
  get playerWithMostHits() {
    return this._playerWithMostHits;
  }
};
