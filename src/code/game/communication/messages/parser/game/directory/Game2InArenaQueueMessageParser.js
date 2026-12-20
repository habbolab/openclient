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
  parse(wrapper) {
    this._position = wrapper.readInteger();
    return true;
  }
};
