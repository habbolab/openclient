var DoorbellWidget = class DoorbellWidget extends RoomWidgetBase {
  static {
    __name(this, "DoorbellWidget");
  }
  static MAX_USERS_ON_DOORBELL_LIST = 50;
  _users = [];
  _view;
  constructor(e, t, r, a) {
    super(e, t, r, a);
    this._view = new DoorbellView(this);
  }
  get mainWindow() {
    return this._view?.mainWindow ?? null;
  }
  get users() {
    return this._users;
  }
  dispose() {
    if (!this.disposed) {
      this._view?.dispose();
      this._view = null;
      this._users = [];
      super.dispose();
    }
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetDoorbellEvent.RINGING, this.onDoorbellRinging);
      e.addEventListener?.(RoomWidgetDoorbellEvent.REJECTED, this.onDoorbellHandled);
      e.addEventListener?.(RoomWidgetDoorbellEvent.ACCEPTED, this.onDoorbellHandled);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetDoorbellEvent.RINGING, this.onDoorbellRinging);
      e.removeEventListener?.(RoomWidgetDoorbellEvent.REJECTED, this.onDoorbellHandled);
      e.removeEventListener?.(RoomWidgetDoorbellEvent.ACCEPTED, this.onDoorbellHandled);
    }
  }
  addUser(e) {
    if (!this._users.includes(e)) {
      if (this._users.length >= DoorbellWidget.MAX_USERS_ON_DOORBELL_LIST) {
        this.deny(e);
        return;
      }
      this._users.push(e);
      this._view?.update();
    }
  }
  removeUser(e) {
    let t = this._users.indexOf(e);
    if (t !== -1) {
      this._users.splice(t, 1);
      this._view?.update();
    }
  }
  accept(e) {
    this.messageListener?.processWidgetMessage(new RoomWidgetLetUserInMessage(e, true));
    this.removeUser(e);
  }
  deny(e) {
    this.messageListener?.processWidgetMessage(new RoomWidgetLetUserInMessage(e, false));
    this.removeUser(e);
  }
  denyAll() {
    for (; this._users.length > 0;) this.deny(this._users[0]);
  }
  onDoorbellRinging = __name((e) => {
    this.addUser(e.userName);
  }, "onDoorbellRinging");
  onDoorbellHandled = __name((e) => {
    this.removeUser(e.userName);
  }, "onDoorbellHandled");
};
