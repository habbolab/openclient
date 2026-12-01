var RoomPermissionsHandler = class extends BaseHandler {
  static {
    __name(this, "RoomPermissionsHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new YouAreControllerMessageEvent((r) => this.onYouAreController(r)));
    e.addMessageEvent(new YouAreNotControllerMessageEvent((r) => this.onYouAreNotController(r)));
    e.addMessageEvent(new YouAreOwnerMessageEvent((r) => this.onYouAreOwner(r)));
  }
  onYouAreController(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(t.flatId);
    if (r != null) {
      r.roomControllerLevel = t.roomControllerLevel;
    }
  }
  onYouAreNotController(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(t.flatId);
    if (r != null) {
      r.roomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
    }
  }
  onYouAreOwner(e) {
    let t = this.listener?.getSession(this._sessionRoomId);
    if (t != null) {
      t.isRoomOwner = true;
    }
  }
};
