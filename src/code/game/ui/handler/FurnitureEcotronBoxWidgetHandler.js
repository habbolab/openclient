var FurnitureEcotronBoxWidgetHandler = class {
  static {
    __name(this, "FurnitureEcotronBoxWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  _objectId = -1;
  _name = "";
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_ECOTRONBOX_WIDGET;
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
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ECOTRONBOX_WIDGET,
      RoomWidgetEcotronBoxOpenMessage.OPEN_ECOTRONBOX,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ECOTRONBOX_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        let model = this._container?.roomEngine
          ?.getRoomObject(furniMessage.roomId, furniMessage.id, furniMessage.category)
          ?.getModel();
        if (model == null) return null;
        this._objectId = furniMessage.id;
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        if (string == null) return null;
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        let className = this._container?.sessionDataManager?.getFloorItemData(number)?.className ?? "";
        let isRoomOwner =
          (this._container?.roomSession?.isRoomOwner ?? false) ||
          (this._container?.sessionDataManager?.isAnyRoomController ?? false);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetEcotronBoxDataUpdateEvent(
            RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO,
            furniMessage.id,
            string,
            className,
            isRoomOwner,
          ),
        );
        break;
      }
      case RoomWidgetEcotronBoxOpenMessage.OPEN_ECOTRONBOX: {
        if (!(roomWidgetMessage instanceof RoomWidgetEcotronBoxOpenMessage)) break;
        let openMessage = roomWidgetMessage;
        if (openMessage.objectId !== this._objectId) return null;
        this._container?.roomSession?.sendPresentOpenMessage(openMessage.objectId);
        break;
      }
    }
    return null;
  }
  imageReady(imageId, bitmapData) {
    if (!this.disposed) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetEcotronBoxDataUpdateEvent(
          RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS,
          0,
          this._name,
          "",
          false,
          bitmapData,
        ),
      );
    }
  }
  imageFailed(imageId) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(event) {
    if (event.type !== RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED || this._container?.events == null) return;
    let presentEvent = event;
    let icon = null;
    let furniData = null;
    this._name = "";
    if (presentEvent.itemType === "s") {
      icon = this._container.roomEngine?.getFurnitureIcon(presentEvent.classId, this);
      furniData = this._container.sessionDataManager?.getFloorItemData(presentEvent.classId);
    } else {
      if (presentEvent.itemType === "i") {
        icon = this._container.roomEngine?.getWallItemIcon(presentEvent.classId, this);
        furniData = this._container.sessionDataManager?.getWallItemData(presentEvent.classId);
      }
    }
    if (furniData != null) {
      this._name = furniData.localizedName;
    }
    if (icon != null) {
      this._container.events.dispatchEvent?.(
        new RoomWidgetEcotronBoxDataUpdateEvent(
          RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS,
          0,
          this._name,
          "",
          false,
          icon.data,
        ),
      );
    }
  }
  update() {}
};
