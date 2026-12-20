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
  parse(wrapper) {
    this._status = wrapper.readInteger();
    this._workletBlockLength = wrapper.readInteger();
    this._gamesPlayed = wrapper.readInteger();
    this._freeGamesLeft = wrapper.readInteger();
    this._deathMatchEnabled = wrapper.bytesAvailable > 0 && wrapper.readBoolean();
    this._cooperativeEnabled = wrapper.bytesAvailable > 0 && wrapper.readBoolean();
    return true;
  }
};
