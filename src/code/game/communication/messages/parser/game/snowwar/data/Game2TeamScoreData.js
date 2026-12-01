var Game2TeamScoreData = class {
  static {
    __name(this, "Game2TeamScoreData");
  }
  _score;
  _teamReference;
  _players;
  constructor(e) {
    this._teamReference = e.readInteger();
    this._score = e.readInteger();
    this._players = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._players.push(new Game2TeamPlayerData(this._teamReference, e));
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
