var SelectionArrowLogic = class extends ObjectLogicBase {
  static {
    __name(this, "SelectionArrowLogic");
  }
  initialize(e) {
    let t = this.object?.getModelController();
    if (this.object != null && t != null) {
      t.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 1);
      this.object.setState(1, 0);
    }
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectVisibilityUpdateMessage ? e : null;
    if (!(t == null || this.object == null)) {
      if (t.type === RoomObjectVisibilityUpdateMessage.ENABLED) {
        this.object.setState(0, 0);
      } else {
        if (t.type === RoomObjectVisibilityUpdateMessage.DISABLED) {
          this.object.setState(1, 0);
        }
      }
    }
  }
};
