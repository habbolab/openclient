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
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (
      this.object == null ||
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) !== 1
    )
      return;
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null) {
      let r =
        t.state === FurnitureHighScoreLogic.SHOW_WIDGET_IN_STATE
          ? RoomObjectWidgetRequestEvent.HIGH_SCORE_DISPLAY
          : RoomObjectWidgetRequestEvent.HIDE_HIGH_SCORE_DISPLAY;
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWidgetRequestEvent(r, this.object));
    }
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(e, t);
    }
  }
};
