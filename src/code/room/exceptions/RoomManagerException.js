var RoomManagerException = class extends Error {
  static {
    __name(this, "RoomManagerException");
  }
  constructor(e = "", t = 0) {
    super(e);
    this.name = "RoomManagerException";
    this.id = t;
  }
};
