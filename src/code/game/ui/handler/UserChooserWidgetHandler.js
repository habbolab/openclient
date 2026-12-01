var UserChooserWidgetHandler = class {
  static {
    __name(this, "UserChooserWidgetHandler");
  }
  _container = null;
  _previewerDisposed = false;
  _messageEvents = [new ConfigurationItemStatesMessageEvent((e) => this.onConfigurationItemStates(e))];
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.USER_CHOOSER;
  }
  set container(e) {
    if (this._container?.connection != null)
      for (let t of this._messageEvents) this._container.connection.removeMessageEvent(t);
    this._container = e;
    if (this._container?.connection != null)
      for (let t of this._messageEvents) this._container.connection.addMessageEvent(t);
  }
  dispose() {
    if (!this.disposed) {
      this.container = null;
      for (let e of this._messageEvents) e.dispose();
      this._messageEvents = null;
      this._previewerDisposed = true;
    }
  }
  getWidgetMessages() {
    return [RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER, RoomWidgetRoomObjectMessage.SELECT_OBJECT];
  }
  isChooserDisabled() {
    return (
      this._container?.roomEngine != null &&
      this._container.roomSession != null &&
      this._container.roomEngine.activeRoomHasChooserDisabled &&
      this._container.roomSession.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER
    );
  }
  isUserBlocked(e) {
    let t = this._container?.roomSession?.userDataManager.getUserDataByIndex(e);
    return (
      t?.type === RoomObjectTypeEnum.OBJECT_TYPE_USER &&
      this._container?.sessionDataManager?.isBlocked(t.webID) === true
    );
  }
  createChooserItem(e) {
    let t = this._container?.roomSession?.userDataManager.getUserDataByIndex(e);
    return t == null
      ? null
      : new ChooserItem(t.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER, t.name, null, t.type);
  }
  onConfigurationItemStates(e) {
    if (
      e.getParser().chooserDisabled &&
      this._container.roomSession.roomControllerLevel < RoomControllerLevelEnum.ROOM_CONTROLLER
    ) {
      this._container.events.dispatchEvent(new HideRoomWidgetEvent(RoomWidgetEnum.USER_CHOOSER));
    }
  }
  processWidgetMessage(e) {
    if (e == null || this._container == null) return null;
    switch (e.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER:
        this.handleUserChooserRequest();
        break;
      case RoomWidgetRoomObjectMessage.SELECT_OBJECT: {
        if (!(e instanceof RoomWidgetRoomObjectMessage)) break;
        let t = e;
        if (t.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
          this._container.roomEngine?.selectRoomObject(this._container.roomSession?.roomId ?? 0, t.id, t.category);
        }
        break;
      }
    }
    return null;
  }
  compareItems(e, t) {
    return e == null || t == null || e.name === t.name || e.name.length === 0 || t.name.length === 0
      ? 1
      : [e.name.toUpperCase(), t.name.toUpperCase()].sort().indexOf(e.name.toUpperCase()) === 0
        ? -1
        : 1;
  }
  handleUserChooserRequest() {
    if (
      this._container?.roomSession == null ||
      this._container.roomEngine == null ||
      this._container.roomSession.userDataManager == null ||
      this.isChooserDisabled()
    )
      return;
    let e = this._container.roomSession.roomId;
    let t = [];
    let r = this._container.roomEngine.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
    for (let a = 0; a < r; a += 1) {
      let s = this._container.roomEngine.getRoomObjectWithIndex(e, a, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
      if (s == null) continue;
      let o = this.createChooserItem(s.getId());
      if (o != null) {
        t.push(o);
      }
    }
    t.sort((a, s) => this.compareItems(a, s));
    this._container.events?.dispatchEvent?.(
      new RoomWidgetChooserContentEvent(RoomWidgetChooserContentEvent.USER_CHOOSER_CONTENT, t),
    );
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
};
