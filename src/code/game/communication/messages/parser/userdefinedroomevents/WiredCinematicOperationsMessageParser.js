var WiredCinematicOperationsMessageParser = class {
  static {
    __name(this, "WiredCinematicOperationsMessageParser");
  }
  _roomId = 0;
  _r5b8281a0d92812 = [];
  get roomId() {
    return this._roomId;
  }
  get operations() {
    return this._r5b8281a0d92812;
  }
  flush() {
    this._roomId = 0;
    this._r5b8281a0d92812 = [];
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._r5b8281a0d92812 = [];
    for (let i = 0; i < count; i++) {
      let actionCode = wrapper.readInteger();
      let paramCount = wrapper.readInteger();
      if (paramCount < 0) return false;
      let params = [];
      for (let j = 0; j < paramCount; j++) params.push(wrapper.readInteger());
      let text = actionCode === CinematicOperation._r09ec78b0dfbc01 ? wrapper.readString() : null;
      this._r5b8281a0d92812.push(new CinematicOperation(actionCode, params, text));
    }
    return true;
  }
};
