var RoomSessionTags = class {
  constructor(e, t) {
    this._tag1 = e;
    this._tag2 = t;
  }
  static {
    __name(this, "RoomSessionTags");
  }
  getMsg() {
    return new SetRoomSessionTagsMessageComposer(this._tag1, this._tag2);
  }
};
