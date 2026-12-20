var FlatControllersMessageParser = class {
  static {
    __name(this, "FlatControllersMessageParser");
  }
  _roomId = 0;
  _controllers = [];
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._controllers.push(new FlatControllerData(wrapper));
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
