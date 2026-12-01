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
  parse(e) {
    this._requesterUserId = e.readInteger();
    this._requesterName = e.readString();
    this._requesterFigure = e.readString();
    this._guideUserId = e.readInteger();
    this._guideName = e.readString();
    this._guideFigure = e.readString();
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
