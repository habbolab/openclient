var RoomToObjectOwnAvatarMoveEvent = class extends RoomToObjectEvent {
  constructor(t, r, a = false, s = false) {
    super(t, a, s);
    this._targetLoc = r;
  }
  static {
    __name(this, "RoomToObjectOwnAvatarMoveEvent");
  }
  static MOVE_TO = "ROAME_MOVE_TO";
  get targetLoc() {
    return this._targetLoc;
  }
};
