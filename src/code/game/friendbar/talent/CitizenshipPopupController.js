var CitizenshipPopupController = class {
  static {
    __name(this, "CitizenshipPopupController");
  }
  _habboTalent;
  _modalDialog = null;
  _disposed = false;
  _roomEntryInfoMessageEvent;
  _citizenshipPopupShown = false;
  constructor(habboTalent) {
    this._habboTalent = habboTalent;
    this._roomEntryInfoMessageEvent = new RoomEntryInfoMessageEvent(this.onRoomEnter.bind(this));
    this._habboTalent.communicationManager?.addHabboConnectionMessageEvent(this._roomEntryInfoMessageEvent);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      this.removeRoomEnterListener();
      this._habboTalent = null;
      this._disposed = true;
    }
  }
  show() {
    this.hide();
    this._modalDialog = this._habboTalent?.getModalXmlWindow("citizenship_welcome") ?? null;
    let rootWindow = this._modalDialog?.rootWindow;
    if (rootWindow == null) return;
    rootWindow.procedure = (windowEvent, windowModel) => {
      this.onWindowEvent(windowEvent, windowModel);
    };
    let headerButtonClose = rootWindow.findChildByName("header_button_close");
    if (headerButtonClose != null) {
      headerButtonClose.visible = false;
    }
  }
  onRoomEnter(messageEvent) {
    if (
      this._habboTalent?.newIdentity &&
      !this._citizenshipPopupShown &&
      this._habboTalent.getBoolean("new.user.citizenship.popup.enabled")
    ) {
      window.setTimeout(() => {
        if (!this._disposed) {
          this.onCitizenshipPopup();
        }
      }, 1e4);
    }
  }
  onCitizenshipPopup() {
    this.removeRoomEnterListener();
    this.show();
    this._citizenshipPopupShown = true;
  }
  removeRoomEnterListener() {
    if (this._habboTalent != null && !this._habboTalent.disposed && this._roomEntryInfoMessageEvent != null) {
      this._habboTalent.communicationManager?.removeHabboConnectionMessageEvent(this._roomEntryInfoMessageEvent);
    }
    this._roomEntryInfoMessageEvent = null;
  }
  hide() {
    if (this._modalDialog != null && !this._modalDialog.disposed) {
      this._modalDialog.dispose();
      this._modalDialog = null;
    }
  }
  onWindowEvent(windowEvent, windowModel) {
    if (!(this._modalDialog == null || this._modalDialog.disposed || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (windowModel.name) {
        case "postpone_citizenship":
          this.hide();
          break;
        case "show_citizenship":
          this.hide();
          this._habboTalent?.tracking?.trackTalentTrackOpen(TalentEnum.CITIZENSHIP, "citizenshippopup");
          this._habboTalent?.send(new GetTalentTrackMessageComposer(TalentEnum.CITIZENSHIP));
          break;
      }
  }
};
