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
  constructor(wrapper) {
    switch (
      ((this._type = wrapper.readInteger()),
      (this._secondsAgo = wrapper.readInteger()),
      (this._isGuide = wrapper.readBoolean()),
      this._type)
    ) {
      case GuideTicketType.NEW_USER_TOUR:
      case GuideTicketType.USER_TOUR:
        this._otherPartyName = wrapper.readString();
        this._otherPartyFigure = wrapper.readString();
        return;
      case GuideTicketType.BULLY_REPORT:
        if (!this.isGuide) {
          this._otherPartyName = wrapper.readString();
          this._otherPartyFigure = wrapper.readString();
          this._roomName = wrapper.readString();
        }
        return;
      case GuideTicketType.INSTRUCTIONS:
        this._otherPartyName = wrapper.readString();
        this._otherPartyFigure = wrapper.readString();
        this._description = wrapper.readString();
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
