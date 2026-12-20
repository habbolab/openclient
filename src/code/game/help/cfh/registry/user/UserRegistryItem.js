var UserRegistryItem = class {
  constructor(userId, userName, figure, roomId, roomName) {
    this.userId = userId;
    this.userName = userName;
    this.figure = figure;
    this.roomId = roomId;
    this.roomName = roomName;
  }
  static {
    __name(this, "UserRegistryItem");
  }
};
