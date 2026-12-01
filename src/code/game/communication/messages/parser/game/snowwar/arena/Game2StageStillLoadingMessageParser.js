var Game2StageStillLoadingMessageParser = class {
  static {
    __name(this, "Game2StageStillLoadingMessageParser");
  }
  _percentage = 0;
  _finishedPlayers = [];
  get percentage() {
    return this._percentage;
  }
  get finishedPlayers() {
    return this._finishedPlayers;
  }
  flush() {
    return false;
  }
  parse(e) {
    this._percentage = e.readInteger();
    this._finishedPlayers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._finishedPlayers.push(e.readInteger());
    return true;
  }
};
