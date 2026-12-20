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
  parse(wrapper) {
    this.webId = wrapper.readInteger();
    this.id = wrapper.readInteger();
    this.newName = wrapper.readString();
    return true;
  }
};
