var FurniRecolorUpdateMessageParser = class {
  static {
    __name(this, "FurniRecolorUpdateMessageParser");
  }
  _updates = null;
  flush() {
    this._updates = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._updates.push(new RecolorUpdateData(wrapper));
    return true;
  }
  get updates() {
    return this._updates;
  }
};
