var SelectionArrowLogic = class extends ObjectLogicBase {
  static {
    __name(this, "SelectionArrowLogic");
  }
  initialize(xml) {
    let modelController = this.object?.getModelController();
    if (this.object != null && modelController != null) {
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ALPHA_MULTIPLIER, 1);
      this.object.setState(1, 0);
    }
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let visibilityMessage =
      roomObjectUpdateMessage instanceof RoomObjectVisibilityUpdateMessage ? roomObjectUpdateMessage : null;
    if (!(visibilityMessage == null || this.object == null)) {
      if (visibilityMessage.type === RoomObjectVisibilityUpdateMessage.ENABLED) {
        this.object.setState(0, 0);
      } else {
        if (visibilityMessage.type === RoomObjectVisibilityUpdateMessage.DISABLED) {
          this.object.setState(1, 0);
        }
      }
    }
  }
};
