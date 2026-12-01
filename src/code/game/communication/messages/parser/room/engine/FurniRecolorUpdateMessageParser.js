var FurniRecolorUpdateMessageParser = class {
  static {
    __name(this, "FurniRecolorUpdateMessageParser");
  }
  _updates = null;
  flush() {
    this._updates = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._updates.push(new RecolorUpdateData(e));
    return true;
  }
  get updates() {
    return this._updates;
  }
};
