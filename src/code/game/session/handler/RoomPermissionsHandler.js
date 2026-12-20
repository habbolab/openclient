var RoomPermissionsHandler = class extends BaseHandler {
  static {
    __name(this, "RoomPermissionsHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new YouAreControllerMessageEvent((event) => this.onYouAreController(event)));
    connection.addMessageEvent(new YouAreNotControllerMessageEvent((event) => this.onYouAreNotController(event)));
    connection.addMessageEvent(new YouAreOwnerMessageEvent((event) => this.onYouAreOwner(event)));
  }
  onYouAreController(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(parser.flatId);
    if (session != null) {
      session.roomControllerLevel = parser.roomControllerLevel;
    }
  }
  onYouAreNotController(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(parser.flatId);
    if (session != null) {
      session.roomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
    }
  }
  onYouAreOwner(messageEvent) {
    let session = this.listener?.getSession(this._sessionRoomId);
    if (session != null) {
      session.isRoomOwner = true;
    }
  }
};
