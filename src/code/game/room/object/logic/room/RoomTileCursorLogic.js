var RoomTileCursorLogic = class RoomTileCursorLogic extends ObjectLogicBase {
  static {
    __name(this, "RoomTileCursorLogic");
  }
  static STATE_ENABLED = 0;
  static STATE_DISABLED = 1;
  static STATE_SHOW_TILE_HEIGHT = 6;
  _lastSourceEventId = null;
  _hiddenOnPurpose = false;
  initialize(e) {
    let modelController = this.object?.getModelController();
    if (this.object != null && modelController != null) {
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 1);
      this.object.setState(RoomTileCursorLogic.STATE_DISABLED, 0);
    }
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    let t = roomObjectUpdateMessage instanceof RoomObjectTileCursorUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null) {
      if (!(this._lastSourceEventId != null && this._lastSourceEventId === t.sourceEventId)) {
        if (t.toggleVisibility) {
          this._hiddenOnPurpose = !this._hiddenOnPurpose;
        }
        super.processUpdateMessage(roomObjectUpdateMessage);
        if (this.object != null) {
          if (this._hiddenOnPurpose || !t.visible) {
            this.object.setState(RoomTileCursorLogic.STATE_DISABLED, 0);
          } else {
            this.object.getModelController().setNumber(RoomObjectVariableEnum.TILE_CURSOR_HEIGHT, t.height);
            this.object.setState(
              t.height > 0.8 ? RoomTileCursorLogic.STATE_SHOW_TILE_HEIGHT : RoomTileCursorLogic.STATE_ENABLED,
              0,
            );
          }
        }
        this._lastSourceEventId = t.sourceEventId;
      }
    }
  }
};
