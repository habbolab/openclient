var DoorbellWidget = class DoorbellWidget extends RoomWidgetBase {
  static {
    __name(this, "DoorbellWidget");
  }
  static MAX_USERS_ON_DOORBELL_LIST = 50;
  _users = [];
  _view;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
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
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetDoorbellEvent.RINGING, this.onDoorbellRinging);
      eventDispatcher.addEventListener?.(RoomWidgetDoorbellEvent.REJECTED, this.onDoorbellHandled);
      eventDispatcher.addEventListener?.(RoomWidgetDoorbellEvent.ACCEPTED, this.onDoorbellHandled);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetDoorbellEvent.RINGING, this.onDoorbellRinging);
      eventDispatcher.removeEventListener?.(RoomWidgetDoorbellEvent.REJECTED, this.onDoorbellHandled);
      eventDispatcher.removeEventListener?.(RoomWidgetDoorbellEvent.ACCEPTED, this.onDoorbellHandled);
    }
  }
  addUser(userName) {
    if (!this._users.includes(userName)) {
      if (this._users.length >= DoorbellWidget.MAX_USERS_ON_DOORBELL_LIST) {
        this.deny(userName);
        return;
      }
      this._users.push(userName);
      this._view?.update();
    }
  }
  removeUser(user) {
    let index = this._users.indexOf(user);
    if (index !== -1) {
      this._users.splice(index, 1);
      this._view?.update();
    }
  }
  accept(userName) {
    this.messageListener?.processWidgetMessage(new RoomWidgetLetUserInMessage(userName, true));
    this.removeUser(userName);
  }
  deny(userName) {
    this.messageListener?.processWidgetMessage(new RoomWidgetLetUserInMessage(userName, false));
    this.removeUser(userName);
  }
  denyAll() {
    for (; this._users.length > 0;) this.deny(this._users[0]);
  }
  onDoorbellRinging = __name((event) => {
    this.addUser(event.userName);
  }, "onDoorbellRinging");
  onDoorbellHandled = __name((event) => {
    this.removeUser(event.userName);
  }, "onDoorbellHandled");
};
