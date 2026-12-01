var RoomDataHandler = class extends BaseHandler {
  static {
    __name(this, "RoomDataHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new GetGuestRoomResultEvent((r) => this.onRoomResult(r)));
  }
  onRoomResult(e) {
    let t = e.getParser();
    if (t == null || t.roomForward) return;
    let r = this.listener?.getSession(this._sessionRoomId);
    if (r == null) return;
    let a = t.data;
    if (a != null) {
      r.tradeMode = a.tradeMode;
      r.isGuildRoom = a.habboGroupId !== 0;
      r.doorMode = a.doorMode;
      r.arePetsAllowed = a.allowPets;
      r.roomModerationSettings = t.roomModerationSettings;
      this.dispatch(new RoomSessionPropertyUpdateEvent(RoomSessionPropertyUpdateEvent.ALLOW_PETS, r));
      this.dispatch(new RoomSessionEvent(RoomSessionEvent.SESSION_ROOM_DATA, r));
    }
  }
};
