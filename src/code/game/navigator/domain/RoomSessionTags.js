var RoomSessionTags = class {
  constructor(tag1, tag2) {
    this._tag1 = tag1;
    this._tag2 = tag2;
  }
  static {
    __name(this, "RoomSessionTags");
  }
  getMsg() {
    return new SetRoomSessionTagsMessageComposer(this._tag1, this._tag2);
  }
};
