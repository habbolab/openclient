var FurnitureYoutubeLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureYoutubeLogic");
  }
  get widget() {
    return RoomWidgetEnum.YOUTUBE;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectDataRequestEvent.URL_PREFIX]);
  }
  update(time) {
    super.update(time);
    if (this.object == null) return;
    if (!this.object.getModel()?.hasString(RoomObjectVariableEnum.SESSION_URL_PREFIX)) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectDataRequestEvent(RoomObjectDataRequestEvent.URL_PREFIX, this.object),
      );
    }
  }
};
