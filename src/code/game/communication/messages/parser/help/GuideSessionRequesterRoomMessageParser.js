var GuideSessionRequesterRoomMessageParser = class {
  static {
    __name(this, "GuideSessionRequesterRoomMessageParser");
  }
  _requesterRoomId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._requesterRoomId = wrapper.readInteger();
    return true;
  }
  getRequesterRoomId() {
    return this._requesterRoomId;
  }
};
