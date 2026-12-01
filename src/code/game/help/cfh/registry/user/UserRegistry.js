var UserRegistry = class UserRegistry {
  static {
    __name(this, "UserRegistry");
  }
  static MAX_USERS_TO_STORE = 80;
  _registry = new HabboMap();
  _roomName = "";
  _roomId = 0;
  _usersMissingRoomName = [];
  getRegistry() {
    return this._registry;
  }
  getEntry(e) {
    return this._registry.getValue(e) ?? null;
  }
  registerRoom(e, t) {
    this._roomId = e;
    this._roomName = t;
    if (this._roomName !== "") {
      this.addRoomNameForMissing();
    }
  }
  registerUser(e, t, r = "") {
    if (this._registry.getValue(e) != null) {
      this._registry.remove(e);
    }
    let a = new UserRegistryItem(e, t, r, this._roomId, this._roomName);
    if (this._roomName === "") {
      this._usersMissingRoomName.push(e);
    }
    this._registry.add(e, a);
    this.purgeUserIndex();
  }
  get roomName() {
    return this._roomName;
  }
  get roomId() {
    return this._roomId;
  }
  purgeUserIndex() {
    for (; this._registry.length > UserRegistry.MAX_USERS_TO_STORE;) {
      let e = this._registry.getKey(0);
      if (e == null) break;
      this._registry.remove(e);
    }
  }
  addRoomNameForMissing() {
    for (; this._usersMissingRoomName.length > 0;) {
      let e = this._usersMissingRoomName.shift();
      if (e == null) continue;
      let t = this._registry.getValue(e);
      if (t != null && t.roomId === this._roomId) {
        t.roomName = this._roomName;
      }
    }
  }
};
