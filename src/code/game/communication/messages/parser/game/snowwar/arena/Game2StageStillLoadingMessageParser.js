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
  parse(wrapper) {
    this._percentage = wrapper.readInteger();
    this._finishedPlayers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._finishedPlayers.push(wrapper.readInteger());
    return true;
  }
};
