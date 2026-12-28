var CheckUserNameResultMessageParser = class {
  static {
    __name(this, "CheckUserNameResultMessageParser");
  }
  resultCode = -1;
  name = "";
  nameSuggestions = null;
  forNameChange = false;
  flush() {
    this.resultCode = -1;
    this.name = "";
    this.nameSuggestions = null;
    this.forNameChange = false;
    return true;
  }
  parse(wrapper) {
    this.resultCode = wrapper.readInteger();
    this.name = wrapper.readString();
    let count = wrapper.readInteger();
    this.nameSuggestions = [];
    for (let i = 0; i < count; i++) this.nameSuggestions.push(wrapper.readString());
    this.forNameChange = wrapper.bytesAvailable > 0 && wrapper.readBoolean();
    return true;
  }
};
