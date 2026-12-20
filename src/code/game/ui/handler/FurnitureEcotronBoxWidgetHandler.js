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
        let t = roomWidgetMessage;
        let model = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category)?.getModel();
        if (model == null) return null;
        this._objectId = t.id;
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
            t.id,
            string,
            className,
            isRoomOwner,
          ),
        );
        break;
      }
      case RoomWidgetEcotronBoxOpenMessage.OPEN_ECOTRONBOX: {
        if (!(roomWidgetMessage instanceof RoomWidgetEcotronBoxOpenMessage)) break;
        let t = roomWidgetMessage;
        if (t.objectId !== this._objectId) return null;
        this._container?.roomSession?.sendPresentOpenMessage(t.objectId);
        break;
      }
    }
    return null;
  }
  imageReady(e, bitmapData) {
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
  imageFailed(e) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(event) {
    if (event.type !== RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED || this._container?.events == null) return;
    let t = event;
    let r = null;
    let a = null;
    this._name = "";
    if (t.itemType === "s") {
      r = this._container.roomEngine?.getFurnitureIcon(t.classId, this);
      a = this._container.sessionDataManager?.getFloorItemData(t.classId);
    } else {
      if (t.itemType === "i") {
        r = this._container.roomEngine?.getWallItemIcon(t.classId, this);
        a = this._container.sessionDataManager?.getWallItemData(t.classId);
      }
    }
    if (a != null) {
      this._name = a.localizedName;
    }
    if (r != null) {
      this._container.events.dispatchEvent?.(
        new RoomWidgetEcotronBoxDataUpdateEvent(
          RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS,
          0,
          this._name,
          "",
          false,
          r.data,
        ),
      );
    }
  }
  update() {}
};
