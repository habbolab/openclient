var Game2GameDirectoryStatusMessageParser = class {
  static {
    __name(this, "Game2GameDirectoryStatusMessageParser");
  }
  static STATUS_FAILED_REASON_GAME_DIRECTORY_IS_NOT_AVAILABLE = 2;
  static STATUS_FAILED_REASON_HOTEL_IS_CLOSED = 3;
  static STATUS_FAILED_REASON_UNKNOWN = 1;
  static STATUS_OK = 0;
  _status = 0;
  _workletBlockLength = 0;
  _gamesPlayed = 0;
  _freeGamesLeft = 0;
  _deathMatchEnabled = false;
  _cooperativeEnabled = false;
  get status() {
    return this._status;
  }
  get workletBlockLength() {
    return this._workletBlockLength;
  }
  get gamesPlayed() {
    return this._gamesPlayed;
  }
  get freeGamesLeft() {
    return this._freeGamesLeft;
  }
  get hasUnlimitedGames() {
    return this._freeGamesLeft === -1;
  }
  get deathMatchEnabled() {
    return this._deathMatchEnabled;
  }
  get cooperativeEnabled() {
    return this._cooperativeEnabled;
  }
  flush() {
    return false;
  }
  parse(e) {
    this._status = e.readInteger();
    this._workletBlockLength = e.readInteger();
    this._gamesPlayed = e.readInteger();
    this._freeGamesLeft = e.readInteger();
    this._deathMatchEnabled = e.bytesAvailable > 0 && e.readBoolean();
    this._cooperativeEnabled = e.bytesAvailable > 0 && e.readBoolean();
    return true;
  }
};
