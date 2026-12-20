var InstantMessageContentData = class InstantMessageContentData {
  static {
    __name(this, "InstantMessageContentData");
  }
  constructor(messageType, messageText = "", habbiconId = 0) {
    this._messageType = messageType;
    this._messageText = messageText;
    this._habbiconId = habbiconId;
  }
  static TYPE_TEXT = 0;
  static TYPE_HABBICON = 1;
  static parse(wrapper) {
    switch (wrapper.readInteger()) {
      case InstantMessageContentData.TYPE_TEXT:
        return new InstantMessageContentData(InstantMessageContentData.TYPE_TEXT, wrapper.readString(), 0);
      case InstantMessageContentData.TYPE_HABBICON:
        return new InstantMessageContentData(InstantMessageContentData.TYPE_HABBICON, "", wrapper.readInteger());
    }
    return new InstantMessageContentData(InstantMessageContentData.TYPE_TEXT, "", 0);
  }
  get messageType() {
    return this._messageType;
  }
  get messageText() {
    return this._messageText;
  }
  get habbiconId() {
    return this._habbiconId;
  }
};
