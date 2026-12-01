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
  set container(e) {
    this._container = e;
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
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_STICKIE_WIDGET: {
        if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category);
        let a = r?.getModel();
        if (a == null || r == null) return null;
        let s = a.getString(RoomObjectVariableEnum.FURNITURE_ITEMDATA);
        if (s.length < 6) return null;
        let o = s;
        let d = "";
        let c = s.indexOf(" ");
        if (c > 0) {
          o = s.slice(0, c);
          d = s.slice(c + 1);
        }
        let f =
          (this._container?.roomSession?.isRoomOwner ?? false) ||
          (this._container?.sessionDataManager?.isAnyRoomController ?? false);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetStickieDataUpdateEvent(
            RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA,
            t.id,
            r.getType(),
            d,
            o,
            f,
          ),
        );
        break;
      }
      case RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_UPDATE: {
        if (!(e instanceof RoomWidgetStickieSendUpdateMessage)) break;
        let t = e;
        this._container?.roomEngine?.modifyRoomObjectData(
          t.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
          t.colorHex,
          t.text,
        );
        break;
      }
      case RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_DELETE: {
        if (!(e instanceof RoomWidgetStickieSendUpdateMessage)) break;
        let t = e;
        this._container?.roomEngine?.deleteRoomObject(t.objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
};
