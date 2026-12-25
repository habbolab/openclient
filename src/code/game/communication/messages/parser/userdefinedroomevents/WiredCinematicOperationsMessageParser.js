var WiredCinematicOperationsMessageParser = class {
  static {
    __name(this, "WiredCinematicOperationsMessageParser");
  }
  _roomId = 0;
  _operations = [];
  get roomId() {
    return this._roomId;
  }
  get operations() {
    return this._operations;
  }
  flush() {
    this._roomId = 0;
    this._operations = [];
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._operations = [];
    for (let i = 0; i < count; i++) {
      let actionCode = wrapper.readInteger();
      let paramCount = wrapper.readInteger();
      if (paramCount < 0) return false;
      let params = [];
      for (let j = 0; j < paramCount; j++) params.push(wrapper.readInteger());
      let text = actionCode === CinematicOperation.CINEMATIC_OPERATION_SHOW_SPEECH ? wrapper.readString() : null;
      this._operations.push(new CinematicOperation(actionCode, params, text));
    }
    return true;
  }
};
