var Game2SnowWarGameStats = class {
  static {
    __name(this, "Game2SnowWarGameStats");
  }
  _playerWithMostKills;
  _playerWithMostHits;
  constructor(wrapper) {
    this._playerWithMostKills = wrapper.readInteger();
    this._playerWithMostHits = wrapper.readInteger();
  }
  get playerWithMostKills() {
    return this._playerWithMostKills;
  }
  get playerWithMostHits() {
    return this._playerWithMostHits;
  }
};
