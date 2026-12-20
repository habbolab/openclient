var RoomSessionEventHandler = class {
  constructor(component) {
    this._component = component;
    this._component?.roomSessionManager?.events.addEventListener?.(RoomSessionEvent.CREATED, this.onRoomSessionCreated);
    this._component?.roomSessionManager?.events.addEventListener?.(RoomSessionEvent.ENDED, this.onRoomSessionEnded);
  }
  static {
    __name(this, "RoomSessionEventHandler");
  }
  dispose() {
    if (!this.disposed) {
      this._component?.roomSessionManager?.events.removeEventListener?.(
        RoomSessionEvent.CREATED,
        this.onRoomSessionCreated,
      );
      this._component?.roomSessionManager?.events.removeEventListener?.(
        RoomSessionEvent.ENDED,
        this.onRoomSessionEnded,
      );
      this._component = null;
    }
  }
  get disposed() {
    return this._component == null;
  }
  onRoomSessionCreated = __name((event) => {
    this._component?.roomEntered();
  }, "onRoomSessionCreated");
  onRoomSessionEnded = __name((event) => {
    this._component?.roomLeft();
  }, "onRoomSessionEnded");
};
