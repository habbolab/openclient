var PendingGuideTicket = class {
  static {
    __name(this, "PendingGuideTicket");
  }
  _type = 0;
  _secondsAgo = 0;
  _isGuide = false;
  _otherPartyName = null;
  _otherPartyFigure = null;
  _description = null;
  _roomName = null;
  constructor(e) {
    switch (
      ((this._type = e.readInteger()),
      (this._secondsAgo = e.readInteger()),
      (this._isGuide = e.readBoolean()),
      this._type)
    ) {
      case GuideTicketType.NEW_USER_TOUR:
      case GuideTicketType.USER_TOUR:
        this._otherPartyName = e.readString();
        this._otherPartyFigure = e.readString();
        return;
      case GuideTicketType.BULLY_REPORT:
        if (!this.isGuide) {
          this._otherPartyName = e.readString();
          this._otherPartyFigure = e.readString();
          this._roomName = e.readString();
        }
        return;
      case GuideTicketType.INSTRUCTIONS:
        this._otherPartyName = e.readString();
        this._otherPartyFigure = e.readString();
        this._description = e.readString();
        return;
    }
  }
  get type() {
    return this._type;
  }
  get secondsAgo() {
    return this._secondsAgo;
  }
  get isGuide() {
    return this._isGuide;
  }
  get otherPartyName() {
    return this._otherPartyName;
  }
  get otherPartyFigure() {
    return this._otherPartyFigure;
  }
  get description() {
    return this._description;
  }
  get roomName() {
    return this._roomName;
  }
};
