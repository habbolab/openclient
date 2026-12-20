var RoomEventViewCtrl = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "RoomEventViewCtrl");
  }
  _window = null;
  _eventNameInput = null;
  _eventDescriptionInput = null;
  get disposed() {
    return this._navigator == null;
  }
  dispose() {
    this._navigator = null;
    this._window?.dispose();
    this._window = null;
    this._eventNameInput = null;
    this._eventDescriptionInput = null;
  }
  show() {
    if (this._window != null && this._window.visible) {
      this._window.visible = false;
      return;
    }
    this.prepareWindow();
    this.clearErrors();
    let roomEventData = this._navigator?.data.roomEventData ?? null;
    if (roomEventData == null) {
      this.createEvent();
    } else {
      this.editEvent(roomEventData);
    }
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  editEvent(roomEventData) {
    if (this._window != null) {
      this._window.caption = this._navigator?.getText("navigator.eventsettings.editcaption") ?? "";
      this._eventNameInput?.setText(roomEventData.eventName);
      this._eventDescriptionInput?.setText(roomEventData.eventDescription);
    }
  }
  createEvent() {
    if (this._window != null) {
      this._window.caption = this._navigator?.getText("navigator.createevent") ?? "";
      this._eventDescriptionInput?.goBackToInitialState();
      this._eventNameInput?.goBackToInitialState();
    }
  }
  getInput(e) {
    return this._window?.findChildByName(e);
  }
  onClose = __name((e) => {
    this.close();
  }, "onClose");
  save() {
    let roomEventData = this._navigator?.data.roomEventData ?? null;
    if (roomEventData == null || this._navigator == null) return;
    let adId = roomEventData.adId;
    let text = this._eventNameInput?.getText() ?? "";
    let text2 = this._eventDescriptionInput?.getText() ?? "";
    if (this.isMandatoryFieldsFilled()) {
      this._navigator.send(new EditEventMessageComposer(adId, text, text2));
    }
  }
  onEndButtonClick = __name((e) => {
    let roomEventData = this._navigator?.data.roomEventData ?? null;
    if (roomEventData != null) {
      this._navigator?.send(new CancelEventMessageComposer(roomEventData.adId));
    }
    this.close();
  }, "onEndButtonClick");
  onCancelButtonClick = __name((e) => {
    this.close();
  }, "onCancelButtonClick");
  onUnfocus = __name((e) => {
    if (this._navigator?.data.roomEventData != null) {
      this.save();
    }
  }, "onUnfocus");
  onRoomAdError = __name((e) => {
    this.clearErrors();
    let t = ClassUtils.getParserAs(e, RoomAdErrorMessageParser);
    if (t == null) return;
    let errorCode = t.errorCode;
    if (errorCode === 0) {
      this._eventNameInput?.displayError(this._navigator?.getText("roomad.error.0.description") ?? "");
      this._eventNameInput?.setText(t.filteredText);
    } else {
      if (errorCode === 1) {
        this._eventDescriptionInput?.displayError(this._navigator?.getText("roomad.error.0.description") ?? "");
        this._eventDescriptionInput?.setText(t.filteredText);
      }
    }
  }, "onRoomAdError");
  isMandatoryFieldsFilled() {
    this.clearErrors();
    return (
      this._eventNameInput?.checkMandatory(this._navigator?.getText("navigator.eventsettings.nameerr") ?? "") ?? false
    );
  }
  clearErrors() {
    this._eventNameInput?.clearErrors();
    this._eventDescriptionInput?.clearErrors();
  }
  prepareWindow() {
    if (!(this._window != null || this._navigator == null)) {
      this._window = this._navigator.getXmlWindow("iro_event_settings");
      if (this._window == null) throw new Error("Failed to build iro_event_settings");
      this.addMouseClickListener(this._window.findChildByTag("close"), this.onClose);
      this.addMouseClickListener(this._window.findChildByName("end_button"), this.onEndButtonClick);
      this.addMouseClickListener(this._window.findChildByName("cancel_button"), this.onCancelButtonClick);
      this._eventNameInput = new TextFieldManager(this._navigator, this.getInput("event_name"), 25);
      this._eventDescriptionInput = new TextFieldManager(this._navigator, this.getInput("event_desc"), 100);
      this._eventNameInput.input?.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onUnfocus);
      this._eventDescriptionInput.input?.addEventListener(WindowEvent.WINDOW_EVENT_UNFOCUSED, this.onUnfocus);
      this._navigator.communication.addHabboConnectionMessageEvent(new RoomAdErrorEvent(this.onRoomAdError));
      this._window.center();
    }
  }
  addMouseClickListener(windowModel, callback) {
    windowModel?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
};
