var RoomObjectVisibilityUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t) {
    super(null, null);
    this._type = t;
  }
  static {
    __name(this, "RoomObjectVisibilityUpdateMessage");
  }
  static ENABLED = "ROVUM_ENABLED";
  static DISABLED = "ROVUM_DISABLED";
  get type() {
    return this._type;
  }
};
