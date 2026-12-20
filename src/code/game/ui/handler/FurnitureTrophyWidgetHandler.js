var FurnitureTrophyWidgetHandler = class {
  static {
    __name(this, "FurnitureTrophyWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_TROPHY_WIDGET;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (this.disposed || roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        let model = this._container?.roomEngine
          ?.getRoomObject(furniMessage.roomId, furniMessage.id, furniMessage.category)
          ?.getModel();
        if (model == null) return null;
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let trophyData = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        let viewType = Number.parseInt(model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS), 10);
        let name = trophyData.substring(0, trophyData.indexOf("	"));
        trophyData = trophyData.substring(name.length + 1);
        let date = trophyData.substring(0, trophyData.indexOf("	"));
        let message = trophyData.substring(date.length + 1);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetTrophyDataUpdateEvent(
            RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA,
            number,
            name,
            date,
            message,
            viewType,
          ),
        );
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
