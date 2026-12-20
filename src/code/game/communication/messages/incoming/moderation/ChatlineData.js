var ChatlineData = class {
  static {
    __name(this, "ChatlineData");
  }
  timeStamp;
  chatterId;
  chatterName;
  msg;
  hasHighlighting;
  constructor(wrapper) {
    this.timeStamp = wrapper.readString();
    this.chatterId = wrapper.readInteger();
    this.chatterName = wrapper.readString();
    this.msg = wrapper.readString();
    this.hasHighlighting = wrapper.readBoolean();
  }
};
