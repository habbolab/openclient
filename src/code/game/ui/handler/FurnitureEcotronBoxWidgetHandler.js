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
  set container(e) {
    this._container = e;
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
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_ECOTRONBOX_WIDGET: {
        if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = e;
        let a = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category)?.getModel();
        if (a == null) return null;
        this._objectId = t.id;
        let s = a.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        if (s == null) return null;
        let o = a.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        let c = this._container?.sessionDataManager?.getFloorItemData(o)?.className ?? "";
        let f =
          (this._container?.roomSession?.isRoomOwner ?? false) ||
          (this._container?.sessionDataManager?.isAnyRoomController ?? false);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetEcotronBoxDataUpdateEvent(
            RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO,
            t.id,
            s,
            c,
            f,
          ),
        );
        break;
      }
      case RoomWidgetEcotronBoxOpenMessage.OPEN_ECOTRONBOX: {
        if (!(e instanceof RoomWidgetEcotronBoxOpenMessage)) break;
        let t = e;
        if (t.objectId !== this._objectId) return null;
        this._container?.roomSession?.sendPresentOpenMessage(t.objectId);
        break;
      }
    }
    return null;
  }
  imageReady(e, t) {
    if (!this.disposed) {
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetEcotronBoxDataUpdateEvent(
          RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS,
          0,
          this._name,
          "",
          false,
          t,
        ),
      );
    }
  }
  imageFailed(e) {}
  getProcessedEvents() {
    return [RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED];
  }
  processEvent(e) {
    if (e.type !== RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED || this._container?.events == null) return;
    let t = e;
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
