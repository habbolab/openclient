var UserNameChangedMessageParser = class {
  static {
    __name(this, "UserNameChangedMessageParser");
  }
  webId = -1;
  id = -1;
  newName = "";
  flush() {
    this.webId = -1;
    this.id = -1;
    this.newName = "";
    return true;
  }
  parse(e) {
    this.webId = e.readInteger();
    this.id = e.readInteger();
    this.newName = e.readString();
    return true;
  }
};
