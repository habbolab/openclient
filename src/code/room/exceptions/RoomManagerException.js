var RoomManagerException = class extends Error {
  static {
    __name(this, "RoomManagerException");
  }
  constructor(message = "", id = 0) {
    super(message);
    this.name = "RoomManagerException";
    this.id = id;
  }
};
