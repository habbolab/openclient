var CitizenshipPopupController = class {
  static {
    __name(this, "CitizenshipPopupController");
  }
  _habboTalent;
  _modalDialog = null;
  _disposed = false;
  _roomEntryInfoMessageEvent;
  _citizenshipPopupShown = false;
  constructor(e) {
    this._habboTalent = e;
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
    let e = this._modalDialog?.rootWindow;
    if (e == null) return;
    e.procedure = (r, a) => {
      this.onWindowEvent(r, a);
    };
    let t = e.findChildByName("header_button_close");
    if (t != null) {
      t.visible = false;
    }
  }
  onRoomEnter(e) {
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
  onWindowEvent(e, t) {
    if (!(this._modalDialog == null || this._modalDialog.disposed || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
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
