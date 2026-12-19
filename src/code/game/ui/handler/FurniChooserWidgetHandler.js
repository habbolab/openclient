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
  set container(e) {
    this._container = e;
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
    let r = this._container?.roomSession;
    return r ? (this._container?.roomEngine?.getRoomObject(r.roomId, e, t) ?? null) : null;
  }
  processWidgetMessage(e) {
    if (e == null || this._container == null) return null;
    switch (e.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER:
        this.sendFurniChooserContent();
        break;
      case RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER_ADD: {
        if (!(e instanceof RoomWidgetRequestWidgetMessage)) break;
        let t = e;
        let r = this.getRoomObject(t.id, t.category);
        let a = this.createChooserItem(r, t.category);
        if (a != null) {
          this._container.events?.dispatchEvent?.(
            new RoomWidgetChooserContentEvent(
              RoomWidgetChooserContentEvent.FURNI_CHOOSER_CONTENT_ADD,
              [a],
              this._container.sessionDataManager?.isAnyRoomController ?? false,
            ),
          );
        }
        break;
      }
      case RoomWidgetRoomObjectMessage.SELECT_OBJECT: {
        if (!(e instanceof RoomWidgetRoomObjectMessage)) break;
        let t = e;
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
      let d = e.getModel();
      return d == null
        ? null
        : ((r = d.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID)),
          (a = this._container.sessionDataManager?.getFloorItemData(r) ?? null),
          (s = a?.localizedName ?? e.getType()),
          (o = d.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME)),
          new ChooserItem(e.getId(), RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE, s, o));
    }
    if (t === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) {
      let d = e.getType();
      let c = e.getModel();
      if (c == null) return null;
      if (d.indexOf("poster") === 0) {
        let f = Number.parseInt(d.replace("poster", ""), 10);
        s = this._container.localization?.getLocalization(`poster_${f}_name`, `poster_${f}_name`) ?? `poster_${f}_name`;
      } else {
        r = c.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
        a = this._container.sessionDataManager?.getWallItemData(r) ?? null;
        s = a != null && a.localizedName.length > 0 ? a.localizedName : d;
      }
      o = c.getString(RoomObjectVariableEnum.FURNITURE_OWNER_NAME);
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
    let e = this._container.roomSession.roomId;
    let t = [];
    let r = this._container.roomEngine.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
    for (let a = 0; a < r; a += 1) {
      let s = this._container.roomEngine.getRoomObjectWithIndex(e, a, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      let o = this.createChooserItem(s, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
      if (o != null) {
        t.push(o);
      }
    }
    r = this._container.roomEngine.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
    for (let a = 0; a < r; a += 1) {
      let s = this._container.roomEngine.getRoomObjectWithIndex(e, a, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
      let o = this.createChooserItem(s, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM);
      if (o != null) {
        t.push(o);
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
  processEvent(e) {}
  update() {}
};
