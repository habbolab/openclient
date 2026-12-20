var RoomObjectVisibilityUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(type) {
    super(null, null);
    this._type = type;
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
