var Game2TeamScoreData = class {
  static {
    __name(this, "Game2TeamScoreData");
  }
  _score;
  _teamReference;
  _players;
  constructor(wrapper) {
    this._teamReference = wrapper.readInteger();
    this._score = wrapper.readInteger();
    this._players = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._players.push(new Game2TeamPlayerData(this._teamReference, wrapper));
  }
  get score() {
    return this._score;
  }
  get teamReference() {
    return this._teamReference;
  }
  get players() {
    return this._players;
  }
};
