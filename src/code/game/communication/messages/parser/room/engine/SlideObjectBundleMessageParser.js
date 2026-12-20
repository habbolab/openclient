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
    let startX = wrapper.readInteger();
    let startY = wrapper.readInteger();
    let targetX = wrapper.readInteger();
    let targetY = wrapper.readInteger();
    let count = wrapper.readInteger();
    this._objectList = [];
    for (let i = 0; i < count; i++) {
      let objectId = wrapper.readInteger();
      let startZ = Number(wrapper.readString());
      let targetZ = Number(wrapper.readString());
      let vector3d = new Vector3d(startX, startY, startZ);
      let vector3d2 = new Vector3d(targetX, targetY, targetZ);
      this._objectList.push(new SlideObjectMessageData(objectId, vector3d, vector3d2));
    }
    this._id = wrapper.readInteger();
    if (!wrapper.bytesAvailable) return true;
    let avatarMoveType = wrapper.readInteger();
    switch (avatarMoveType) {
      case 0:
        break;
      case 1:
      case 2: {
        let avatarId = wrapper.readInteger();
        let startZ = Number(wrapper.readString());
        let targetZ = Number(wrapper.readString());
        let vector3d = new Vector3d(startX, startY, startZ);
        let vector3d2 = new Vector3d(targetX, targetY, targetZ);
        let avatarMoveTypeValue =
          avatarMoveType === 1 ? SlideObjectMessageData.MOVE_TYPE_MOVE : SlideObjectMessageData.MOVE_TYPE_SLIDE;
        this._avatar = new SlideObjectMessageData(avatarId, vector3d, vector3d2, avatarMoveTypeValue);
        break;
      }
      default:
        break;
    }
    return true;
  }
};
