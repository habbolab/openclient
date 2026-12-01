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
  parse(e) {
    this.resultCode = e.readInteger();
    this.name = e.readString();
    let t = e.readInteger();
    this.nameSuggestions = [];
    for (let r = 0; r < t; r++) this.nameSuggestions.push(e.readString());
    return true;
  }
};
