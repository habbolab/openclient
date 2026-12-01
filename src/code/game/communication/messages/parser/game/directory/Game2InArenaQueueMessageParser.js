var Game2InArenaQueueMessageParser = class {
  static {
    __name(this, "Game2InArenaQueueMessageParser");
  }
  _position = 0;
  get position() {
    return this._position;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._position = e.readInteger();
    return true;
  }
};
