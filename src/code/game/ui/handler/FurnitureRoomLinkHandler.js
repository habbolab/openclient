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
    let objectEvent = event;
    if (this._container?.roomEngine == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(
      objectEvent.roomId,
      objectEvent.objectId,
      objectEvent.category,
    );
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
      for (let messageEvent of this._messageEvents) this._container.connection.removeMessageEvent(messageEvent);
    this._messageEvents = [];
  }
  getLink(model) {
    if (model == null) return null;
    let link =
      model
        .getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)
        ?.getValue(FurnitureRoomLinkHandler.INTERNAL_LINK_KEY) ?? null;
    if (link == null || link.length === 0) {
      link = model.getString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK);
    }
    return link == null || link.length === 0 ? null : link;
  }
  onRoomInfo = __name((messageEvent) => {
    let parser = ClassUtils.getParserAs(messageEvent, GetGuestRoomResultMessageParser);
    if (parser == null) return;
    let data = parser.data;
    if (data == null || data.flatId !== this._roomIdToEnter || this._container == null) return;
    this._roomIdToEnter = 0;
    let message =
      this._container.localization?.getLocalization("room.link.confirmation.message") ??
      "${room.link.confirmation.message}";
    if (message.indexOf("%%room_name%%") > -1) {
      message = message.replace("%%room_name%%", data.roomName);
    }
    if (message.indexOf("%%room_owner%%") > -1) {
      message = message.replace("%%room_owner%%", data.ownerName);
    }
    this._confirmDialog =
      this._container.windowManager?.confirm(
        "${room.link.confirmation.title}",
        message,
        HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.BUTTON_CANCEL,
        this.onRoomLinkConfirm,
      ) ?? null;
  }, "onRoomInfo");
  onRoomLinkConfirm = __name((dialog, windowEvent) => {
    if (!(dialog == null || dialog.disposed)) {
      dialog.dispose();
      this._confirmDialog = null;
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_OK && this._link != null && this._link.length > 0) {
        this.createGotoLinkEvent(this._link);
      }
    }
  }, "onRoomLinkConfirm");
  createGotoLinkEvent(link) {
    if (this._container?.roomEngine != null) {
      this._container.roomEngine.context.createLinkEvent(`navigator/goto/${link}`);
    }
  }
};
