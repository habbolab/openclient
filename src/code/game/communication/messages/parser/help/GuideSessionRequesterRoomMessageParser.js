var GuideSessionRequesterRoomMessageParser = class {
  static {
    __name(this, "GuideSessionRequesterRoomMessageParser");
  }
  _requesterRoomId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._requesterRoomId = e.readInteger();
    return true;
  }
  getRequesterRoomId() {
    return this._requesterRoomId;
  }
};
