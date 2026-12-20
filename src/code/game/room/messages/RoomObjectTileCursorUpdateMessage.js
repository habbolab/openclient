var RoomObjectTileCursorUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(vector3d, height, visible, sourceEventId, toggleVisibility = false) {
    super(vector3d, null);
    this._height = height;
    this._visible = visible;
    this._sourceEventId = sourceEventId;
    this._toggleVisibility = toggleVisibility;
  }
  static {
    __name(this, "RoomObjectTileCursorUpdateMessage");
  }
  get height() {
    return this._height;
  }
  get visible() {
    return this._visible;
  }
  get sourceEventId() {
    return this._sourceEventId;
  }
  get toggleVisibility() {
    return this._toggleVisibility;
  }
};
