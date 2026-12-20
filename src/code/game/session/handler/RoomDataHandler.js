var RoomDataHandler = class extends BaseHandler {
  static {
    __name(this, "RoomDataHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new GetGuestRoomResultEvent((event) => this.onRoomResult(event)));
  }
  onRoomResult(messageEvent) {
    let parser = messageEvent.getParser();
    if (parser == null || parser.roomForward) return;
    let session = this.listener?.getSession(this._sessionRoomId);
    if (session == null) return;
    let data = parser.data;
    if (data != null) {
      session.tradeMode = data.tradeMode;
      session.isGuildRoom = data.habboGroupId !== 0;
      session.doorMode = data.doorMode;
      session.arePetsAllowed = data.allowPets;
      session.roomModerationSettings = parser.roomModerationSettings;
      this.dispatch(new RoomSessionPropertyUpdateEvent(RoomSessionPropertyUpdateEvent.ALLOW_PETS, session));
      this.dispatch(new RoomSessionEvent(RoomSessionEvent.SESSION_ROOM_DATA, session));
    }
  }
};
