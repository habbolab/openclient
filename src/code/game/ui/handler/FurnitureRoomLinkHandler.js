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
  set container(container) {
    if (this._container !== container) {
      this.unregisterMessageEvents();
      this._container = container;
      this.registerMessageEvents();
    }
  }
  get disposed() {
    return this._container == null;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_ROOM_LINK];
  }
  processEvent(event) {
    if (event.type !== RoomEngineToWidgetEvent.REQUEST_ROOM_LINK) return;
    let t = event;
    if (this._container?.roomEngine == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    if (roomObject == null) return;
    let model = roomObject.getModel();
    let link = this.getLink(model);
    if (link != null) {
      if (
        this._container.navigator != null &&
        this._container.localization != null &&
        this._container.connection != null
      ) {
        this._confirmDialog?.dispose();
        this._confirmDialog = null;
        this._link = link;
        this._roomIdToEnter = Number.parseInt(link, 10);
        this._container.connection.send(new GetGuestRoomMessageComposer(this._roomIdToEnter, false, false));
      } else {
        this.createGotoLinkEvent(link);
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
    let getGuestRoomResultEvent = new GetGuestRoomResultEvent(this.onRoomInfo);
    this._container.connection.addMessageEvent(getGuestRoomResultEvent);
    this._messageEvents.push(getGuestRoomResultEvent);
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
    let data = t.data;
    if (data == null || data.flatId !== this._roomIdToEnter || this._container == null) return;
    this._roomIdToEnter = 0;
    let a =
      this._container.localization?.getLocalization("room.link.confirmation.message") ??
      "${room.link.confirmation.message}";
    if (a.indexOf("%%room_name%%") > -1) {
      a = a.replace("%%room_name%%", data.roomName);
    }
    if (a.indexOf("%%room_owner%%") > -1) {
      a = a.replace("%%room_owner%%", data.ownerName);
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
