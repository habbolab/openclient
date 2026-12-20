var RoomToObjectOwnAvatarMoveEvent = class extends RoomToObjectEvent {
  constructor(type, targetLoc, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._targetLoc = targetLoc;
  }
  static {
    __name(this, "RoomToObjectOwnAvatarMoveEvent");
  }
  static MOVE_TO = "ROAME_MOVE_TO";
  get targetLoc() {
    return this._targetLoc;
  }
};
