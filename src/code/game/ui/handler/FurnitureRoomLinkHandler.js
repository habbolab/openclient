var FurnitureRoomLinkHandler = class FurnitureRoomLinkHandler {
  static {
    __name(this, "FurnitureRoomLinkHandler");
  }
  static INTERNAL_LINK_KEY = "internalLink";
  _container = null;
  _confirmDialog = null;
  _messageEvents = [];
  _roomIdToEnter = 0;
  _link = null;
  get type() {
    return RoomWidgetEnum.ROOM_LINK;
  }
  set container(e) {
    if (this._container !== e) {
      this.unregisterMessageEvents();
      this._container = e;
      this.registerMessageEvents();
    }
  }
  get disposed() {
    return this._container == null;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_ROOM_LINK];
  }
  processEvent(e) {
    if (e.type !== RoomEngineToWidgetEvent.REQUEST_ROOM_LINK) return;
    let t = e;
    if (this._container?.roomEngine == null) return;
    let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    if (r == null) return;
    let a = r.getModel();
    let s = this.getLink(a);
    if (s != null) {
      if (
        this._container.navigator != null &&
        this._container.localization != null &&
        this._container.connection != null
      ) {
        this._confirmDialog?.dispose();
        this._confirmDialog = null;
        this._link = s;
        this._roomIdToEnter = Number.parseInt(s, 10);
        this._container.connection.send(new GetGuestRoomMessageComposer(this._roomIdToEnter, false, false));
      } else {
        this.createGotoLinkEvent(s);
      }
    }
  }
  update() {}
  dispose() {
    this.unregisterMessageEvents();
    this._confirmDialog?.dispose();
    this._confirmDialog = null;
    this._container = null;
    this._link = null;
    this._roomIdToEnter = 0;
  }
  registerMessageEvents() {
    if (this._container?.connection == null) return;
    let e = new GetGuestRoomResultEvent(this.onRoomInfo);
    this._container.connection.addMessageEvent(e);
    this._messageEvents.push(e);
  }
  unregisterMessageEvents() {
    if (this._container?.connection != null)
      for (let e of this._messageEvents) this._container.connection.removeMessageEvent(e);
    this._messageEvents = [];
  }
  getLink(e) {
    if (e == null) return null;
    let t =
      e
        .getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)
        ?.getValue(FurnitureRoomLinkHandler.INTERNAL_LINK_KEY) ?? null;
    if (t == null || t.length === 0) {
      t = e.getString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK);
    }
    return t == null || t.length === 0 ? null : t;
  }
  onRoomInfo = __name((e) => {
    let t = ClassUtils.getParserAs(e, GetGuestRoomResultMessageParser);
    if (t == null) return;
    let r = t.data;
    if (r == null || r.flatId !== this._roomIdToEnter || this._container == null) return;
    this._roomIdToEnter = 0;
    let a =
      this._container.localization?.getLocalization("room.link.confirmation.message") ??
      "${room.link.confirmation.message}";
    if (a.indexOf("%%room_name%%") > -1) {
      a = a.replace("%%room_name%%", r.roomName);
    }
    if (a.indexOf("%%room_owner%%") > -1) {
      a = a.replace("%%room_owner%%", r.ownerName);
    }
    this._confirmDialog =
      this._container.windowManager?.confirm(
        "${room.link.confirmation.title}",
        a,
        HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.BUTTON_CANCEL,
        this.onRoomLinkConfirm,
      ) ?? null;
  }, "onRoomInfo");
  onRoomLinkConfirm = __name((e, t) => {
    if (!(e == null || e.disposed)) {
      e.dispose();
      this._confirmDialog = null;
      if (t.type === WindowEvent.WINDOW_EVENT_OK && this._link != null && this._link.length > 0) {
        this.createGotoLinkEvent(this._link);
      }
    }
  }, "onRoomLinkConfirm");
  createGotoLinkEvent(e) {
    if (this._container?.roomEngine != null) {
      this._container.roomEngine.context.createLinkEvent(`navigator/goto/${e}`);
    }
  }
};
