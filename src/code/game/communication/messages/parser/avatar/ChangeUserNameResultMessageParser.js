var ChangeUserNameResultMessageParser = class {
  static {
    __name(this, "ChangeUserNameResultMessageParser");
  }
  resultCode = -1;
  name = "";
  nameSuggestions = null;
  flush() {
    this.resultCode = -1;
    this.name = "";
    this.nameSuggestions = null;
    return true;
  }
  parse(wrapper) {
    this.resultCode = wrapper.readInteger();
    this.name = wrapper.readString();
    let count = wrapper.readInteger();
    this.nameSuggestions = [];
    for (let i = 0; i < count; i++) this.nameSuggestions.push(wrapper.readString());
    return true;
  }
};
