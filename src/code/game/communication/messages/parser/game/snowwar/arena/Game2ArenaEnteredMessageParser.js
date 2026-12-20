var Game2ArenaEnteredMessageParser = class {
  static {
    __name(this, "Game2ArenaEnteredMessageParser");
  }
  _player = null;
  flush() {
    if (this._player) {
      this._player.dispose();
      this._player = null;
    }
    return true;
  }
  parse(wrapper) {
    this._player = new Game2PlayerData();
    this._player.parse(wrapper);
    return true;
  }
  get player() {
    return this._player;
  }
};
