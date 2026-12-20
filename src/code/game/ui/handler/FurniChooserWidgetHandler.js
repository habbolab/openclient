var FurniChooserWidgetHandler = class {
  static {
    __name(this, "FurniChooserWidgetHandler");
  }
  _container = null;
  _previewerDisposed = false;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_CHOOSER;
  }
  get container() {
    return this._container;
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
      RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER,
      RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD,
      RoomWidgetRoomObjectMessage.SELECT_OBJECT,
    ];
  }
  getRoomObject(e, t) {
    let roomSession = this._container?.roomSession;
    return roomSession ? (this._container?.roomEngine?.getRoomObject(roomSession.roomId, e, t) ?? null) : null;
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null || this._container == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER:
        this.sendFurniChooserContent();
        break;
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD: {
        if (!(roomWidgetMessage instanceof RoomWidgetRequestWidgetMessage)) break;
        let t = roomWidgetMessage;
        let roomObject = this.getRoomObject(t.id, t.category);
        let chooserItem = this.createChooserItem(roomObject, t.category);
        if (chooserItem != null) {
          this._container.events?.dispatchEvent?.(
            new RoomWidgetChooserContentEvent(
              RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD,
              [chooserItem],
              this._container.sessionDataManager?.isAnyRoomController ?? false,
            ),
          );
        }
        break;
      }
      case RoomWidgetRoomObjectMessage.SELECT_OBJECT: {
        if (!(roomWidgetMessage instanceof RoomWidgetRoomObjectMessage)) break;
        let t = roomWidgetMessage;
        if (
          t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE ||
          t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
        ) {
          this._container.roomEngine?.selectRoomObject(this._container.roomSession?.roomId ?? 0, t.id, t.category);
        }
        break;
      }
    }
    return null;
  }
  createChooserItem(e, t) {
    if (e == null || this._container == null) return null;
    let r;
    let a;
    let s;
    let o;
    if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) {
      let model = e.getModel();
      return model == null
        ? null
        : ((r = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID)),
          (a = this._container.sessionDataManager?.getFloorItemData(r) ?? null),
          (s = a?.localizedName ?? e.getType()),
          (o = model.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME)),
          new ChooserItem(e.getId(), RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, s, o));
    }
    if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      let type = e.getType();
      let model = e.getModel();
      if (model == null) return null;
      if (type.indexOf("poster") === 0) {
        let f = Number.parseInt(type.replace("poster", ""), 10);
        s = this._container.localization?.getLocalization(`poster_${f}_name`, `poster_${f}_name`) ?? `poster_${f}_name`;
      } else {
        r = model.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        a = this._container.sessionDataManager?.getWallItemData(r) ?? null;
        s = a != null && a.localizedName.length > 0 ? a.localizedName : type;
      }
      o = model.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME);
      return new ChooserItem(e.getId(), RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM, s, o);
    }
    return null;
  }
  sendFurniChooserContent() {
    if (
      this._container?.roomSession == null ||
      this._container.roomEngine == null ||
      this._container.roomSession.userDataManager == null
    )
      return;
    let roomId = this._container.roomSession.roomId;
    let t = [];
    let r = this._container.roomEngine.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    for (let i = 0; i < r; i += 1) {
      let roomObjectWithIndex = this._container.roomEngine.getRoomObjectWithIndex(
        roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
      let chooserItem = this.createChooserItem(roomObjectWithIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      if (chooserItem != null) {
        t.push(chooserItem);
      }
    }
    r = this._container.roomEngine.getRoomObjectCount(roomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    for (let i = 0; i < r; i += 1) {
      let roomObjectWithIndex = this._container.roomEngine.getRoomObjectWithIndex(
        roomId,
        i,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM,
      );
      let chooserItem = this.createChooserItem(roomObjectWithIndex, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
      if (chooserItem != null) {
        t.push(chooserItem);
      }
    }
    this._container.events?.dispatchEvent?.(
      new RoomWidgetChooserContentEvent(
        RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT,
        t,
        this._container.sessionDataManager?.isAnyRoomController ?? false,
      ),
    );
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
