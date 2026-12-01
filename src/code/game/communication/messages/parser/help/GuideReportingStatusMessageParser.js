var GuideReportingStatusMessageParser = class GuideReportingStatusMessageParser {
  static {
    __name(this, "GuideReportingStatusMessageParser");
  }
  static GUIDE_REPORTING_STATUS_OK = 0;
  static GUIDE_REPORTING_STATUS_PENDING_TICKET = 1;
  static GUIDE_REPORTING_STATUS_ABUSIVE = 2;
  static GUIDE_REPORTING_STATUS_REPORTING_TOO_QUICKLY = 3;
  _statusCode = 0;
  _pendingTicket = null;
  flush() {
    this._pendingTicket = null;
    return true;
  }
  parse(e) {
    this._statusCode = e.readInteger();
    if (this._statusCode === GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_PENDING_TICKET) {
      this._pendingTicket = new PendingGuideTicket(e);
    }
    return true;
  }
  get statusCode() {
    return this._statusCode;
  }
  get pendingTicket() {
    return this._pendingTicket;
  }
  get localizationCode() {
    switch (this._statusCode) {
      case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_ABUSIVE:
        return "blocked";
      case GuideReportingStatusMessageParser.GUIDE_REPORTING_STATUS_REPORTING_TOO_QUICKLY:
        return "tooquick";
      default:
        return "";
    }
  }
};
