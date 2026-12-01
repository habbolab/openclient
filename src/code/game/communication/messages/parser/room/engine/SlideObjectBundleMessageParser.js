var SlideObjectBundleMessageParser = class {
  static {
    __name(this, "SlideObjectBundleMessageParser");
  }
  _id = -1;
  _objectList = [];
  _avatar = null;
  get id() {
    return this._id;
  }
  get avatar() {
    return this._avatar;
  }
  get objectList() {
    return this._objectList;
  }
  flush() {
    this._id = -1;
    this._avatar = null;
    this._objectList = [];
    return true;
  }
  parse(e) {
    if (!e) return false;
    let t = e.readInteger();
    let r = e.readInteger();
    let a = e.readInteger();
    let s = e.readInteger();
    let o = e.readInteger();
    this._objectList = [];
    for (let c = 0; c < o; c++) {
      let f = e.readInteger();
      let l = Number(e.readString());
      let b = Number(e.readString());
      let _ = new Vector3d(t, r, l);
      let u = new Vector3d(a, s, b);
      this._objectList.push(new SlideObjectMessageData(f, _, u));
    }
    this._id = e.readInteger();
    if (!e.bytesAvailable) return true;
    let d = e.readInteger();
    switch (d) {
      case 0:
        break;
      case 1:
      case 2: {
        let c = e.readInteger();
        let f = Number(e.readString());
        let l = Number(e.readString());
        let b = new Vector3d(t, r, f);
        let _ = new Vector3d(a, s, l);
        let u = d === 1 ? SlideObjectMessageData.MOVE_TYPE_MOVE : SlideObjectMessageData.MOVE_TYPE_SLIDE;
        this._avatar = new SlideObjectMessageData(c, b, _, u);
        break;
      }
      default:
        break;
    }
    return true;
  }
};
