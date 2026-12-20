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
  parse(wrapper) {
    if (!wrapper) return false;
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    let a = wrapper.readInteger();
    let s = wrapper.readInteger();
    let count = wrapper.readInteger();
    this._objectList = [];
    for (let i = 0; i < count; i++) {
      let f = wrapper.readInteger();
      let l = Number(wrapper.readString());
      let b = Number(wrapper.readString());
      let vector3d = new Vector3d(t, r, l);
      let vector3d2 = new Vector3d(a, s, b);
      this._objectList.push(new SlideObjectMessageData(f, vector3d, vector3d2));
    }
    this._id = wrapper.readInteger();
    if (!wrapper.bytesAvailable) return true;
    let d = wrapper.readInteger();
    switch (d) {
      case 0:
        break;
      case 1:
      case 2: {
        let c = wrapper.readInteger();
        let f = Number(wrapper.readString());
        let l = Number(wrapper.readString());
        let vector3d = new Vector3d(t, r, f);
        let vector3d2 = new Vector3d(a, s, l);
        let u = d === 1 ? SlideObjectMessageData.MOVE_TYPE_MOVE : SlideObjectMessageData.MOVE_TYPE_SLIDE;
        this._avatar = new SlideObjectMessageData(c, vector3d, vector3d2, u);
        break;
      }
      default:
        break;
    }
    return true;
  }
};
