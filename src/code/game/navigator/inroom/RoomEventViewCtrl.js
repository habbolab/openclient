var RoomEventViewCtrl = class {
  constructor(e) {
    this._navigator = e;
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
    let e = this._navigator?.data.roomEventData ?? null;
    if (e == null) {
      this.createEvent();
    } else {
      this.editEvent(e);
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
  editEvent(e) {
    if (this._window != null) {
      this._window.caption = this._navigator?.getText("navigator.eventsettings.editcaption") ?? "";
      this._eventNameInput?.setText(e.eventName);
      this._eventDescriptionInput?.setText(e.eventDescription);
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
    let e = this._navigator?.data.roomEventData ?? null;
    if (e == null || this._navigator == null) return;
    let t = e.adId;
    let r = this._eventNameInput?.getText() ?? "";
    let a = this._eventDescriptionInput?.getText() ?? "";
    if (this.isMandatoryFieldsFilled()) {
      this._navigator.send(new EditEventMessageComposer(t, r, a));
    }
  }
  onEndButtonClick = __name((e) => {
    let t = this._navigator?.data.roomEventData ?? null;
    if (t != null) {
      this._navigator?.send(new CancelEventMessageComposer(t.adId));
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
    let r = t.errorCode;
    if (r === 0) {
      this._eventNameInput?.displayError(this._navigator?.getText("roomad.error.0.description") ?? "");
      this._eventNameInput?.setText(t.filteredText);
    } else {
      if (r === 1) {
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
  addMouseClickListener(e, t) {
    e?.addEventListener(WindowMouseEvent.CLICK, t);
  }
};
