var InstantMessageContentData = class InstantMessageContentData {
  static {
    __name(this, "InstantMessageContentData");
  }
  constructor(e, t = "", r = 0) {
    this._messageType = e;
    this._messageText = t;
    this._habbiconId = r;
  }
  static TYPE_TEXT = 0;
  static TYPE_HABBICON = 1;
  static parse(e) {
    switch (e.readInteger()) {
      case InstantMessageContentData.TYPE_TEXT:
        return new InstantMessageContentData(InstantMessageContentData.TYPE_TEXT, e.readString(), 0);
      case InstantMessageContentData.TYPE_HABBICON:
        return new InstantMessageContentData(InstantMessageContentData.TYPE_HABBICON, "", e.readInteger());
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
