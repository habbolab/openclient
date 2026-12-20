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
  getEntry(userId) {
    return this._registry.getValue(userId) ?? null;
  }
  registerRoom(roomId, roomName) {
    this._roomId = roomId;
    this._roomName = roomName;
    if (this._roomName !== "") {
      this.addRoomNameForMissing();
    }
  }
  registerUser(userId, userName, figure = "") {
    if (this._registry.getValue(userId) != null) {
      this._registry.remove(userId);
    }
    let userRegistryItem = new UserRegistryItem(userId, userName, figure, this._roomId, this._roomName);
    if (this._roomName === "") {
      this._usersMissingRoomName.push(userId);
    }
    this._registry.add(userId, userRegistryItem);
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
      let key = this._registry.getKey(0);
      if (key == null) break;
      this._registry.remove(key);
    }
  }
  addRoomNameForMissing() {
    for (; this._usersMissingRoomName.length > 0;) {
      let userId = this._usersMissingRoomName.shift();
      if (userId == null) continue;
      let value = this._registry.getValue(userId);
      if (value != null && value.roomId === this._roomId) {
        value.roomName = this._roomName;
      }
    }
  }
};
