var WiredUiInputResultMessageParser = class WiredUiInputResultMessageParser {
  static {
    __name(this, "WiredUiInputResultMessageParser");
  }
  static ACCEPTED = 0;
  static RESULT_REJECTED = 1;
  static RESULT_FAILED = 2;
  furniId = 0;
  requestId = 0;
  inputKey = null;
  result = 0;
  value = null;
  flush() {
    this.furniId = 0;
    this.requestId = 0;
    this.inputKey = null;
    this.result = WiredUiInputResultMessageParser.RESULT_FAILED;
    this.value = null;
    return true;
  }
  parse(wrapper) {
    this.furniId = wrapper.readInteger();
    this.requestId = wrapper.readInteger();
    this.inputKey = wrapper.readString();
    this.result = wrapper.readInteger();
    this.value = wrapper.readString();
    return true;
  }
};
