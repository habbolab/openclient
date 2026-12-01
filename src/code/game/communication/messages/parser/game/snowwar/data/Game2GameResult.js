var Game2GameResult = class {
  static {
    __name(this, "Game2GameResult");
  }
  static RESULT_TYPE_LOSE = 1;
  static RESULT_TYPE_TIE = 2;
  static RESULT_TYPE_WIN = 0;
  _isDeathMatch;
  _resultType;
  _winnerId;
  constructor(e) {
    this._isDeathMatch = e.readBoolean();
    this._resultType = e.readInteger();
    this._winnerId = e.readInteger();
  }
  get isDeathMatch() {
    return this._isDeathMatch;
  }
  get resultType() {
    return this._resultType;
  }
  get winnerId() {
    return this._winnerId;
  }
};
