var FlatControllersMessageParser = class {
  static {
    __name(this, "FlatControllersMessageParser");
  }
  _roomId = 0;
  _controllers = [];
  parse(e) {
    this._roomId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._controllers.push(new FlatControllerData(e));
    return true;
  }
  flush() {
    this._controllers = [];
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get controllers() {
    return this._controllers;
  }
};
