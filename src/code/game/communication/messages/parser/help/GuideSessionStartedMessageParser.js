var GuideSessionStartedMessageParser = class {
  static {
    __name(this, "GuideSessionStartedMessageParser");
  }
  _requesterUserId = 0;
  _requesterName = "";
  _requesterFigure = "";
  _guideUserId = 0;
  _guideName = "";
  _guideFigure = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this._requesterUserId = wrapper.readInteger();
    this._requesterName = wrapper.readString();
    this._requesterFigure = wrapper.readString();
    this._guideUserId = wrapper.readInteger();
    this._guideName = wrapper.readString();
    this._guideFigure = wrapper.readString();
    return true;
  }
  get requesterUserId() {
    return this._requesterUserId;
  }
  get requesterName() {
    return this._requesterName;
  }
  get requesterFigure() {
    return this._requesterFigure;
  }
  get guideUserId() {
    return this._guideUserId;
  }
  get guideName() {
    return this._guideName;
  }
  get guideFigure() {
    return this._guideFigure;
  }
};
