var FurnitureHighScoreLogic = class FurnitureHighScoreLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureHighScoreLogic");
  }
  static SHOW_WIDGET_IN_STATE = 1;
  getEventTypes() {
    return [RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY, RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY];
  }
  tearDown() {
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY, this.object),
      );
    }
    super.tearDown();
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (
      this.object == null ||
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) !== 1
    )
      return;
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      let eventType =
        dataUpdateMessage.state === FurnitureHighScoreLogic.SHOW_WIDGET_IN_STATE
          ? RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY
          : RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY;
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWidgetRequestEvent(eventType, this.object));
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
};
