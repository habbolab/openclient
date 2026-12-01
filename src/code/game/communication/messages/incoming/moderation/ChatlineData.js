var ChatlineData = class {
  static {
    __name(this, "ChatlineData");
  }
  timeStamp;
  chatterId;
  chatterName;
  msg;
  hasHighlighting;
  constructor(e) {
    this.timeStamp = e.readString();
    this.chatterId = e.readInteger();
    this.chatterName = e.readString();
    this.msg = e.readString();
    this.hasHighlighting = e.readBoolean();
  }
};
