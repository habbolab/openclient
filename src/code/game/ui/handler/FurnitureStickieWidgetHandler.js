var FurnitureStickieWidgetHandler = class {
  static {
    __name(this, "FurnitureStickieWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_STICKIE_WIDGET;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_STICKIE_WIDGET,
      RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_DELETE,
      RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_UPDATE,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_STICKIE_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          furniMessage.roomId,
          furniMessage.id,
          furniMessage.category,
        );
        let model = roomObject?.getModel();
        if (model == null || roomObject == null) return null;
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_ITEMDATA);
        if (string.length < 6) return null;
        let colorHex = string;
        let text = "";
        let index = string.indexOf(" ");
        if (index > 0) {
          colorHex = string.slice(0, index);
          text = string.slice(index + 1);
        }
        let isRoomOwner =
          (this._container?.roomSession?.isRoomOwner ?? false) ||
          (this._container?.sessionDataManager?.isAnyRoomController ?? false);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetStickieDataUpdateEvent(
            RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA,
            furniMessage.id,
            roomObject.getType(),
            text,
            colorHex,
            isRoomOwner,
          ),
        );
        break;
      }
      case RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_UPDATE: {
        if (!(roomWidgetMessage instanceof RoomWidgetStickieSendUpdateMessage)) break;
        let updateMessage = roomWidgetMessage;
        this._container?.roomEngine?.modifyRoomObjectData(
          updateMessage.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          updateMessage.colorHex,
          updateMessage.text,
        );
        break;
      }
      case RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_DELETE: {
        if (!(roomWidgetMessage instanceof RoomWidgetStickieSendUpdateMessage)) break;
        let deleteMessage = roomWidgetMessage;
        this._container?.roomEngine?.deleteRoomObject(
          deleteMessage.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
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
