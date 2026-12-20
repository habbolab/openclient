var GuideTicketCreationResultMessageParser = class GuideTicketCreationResultMessageParser {
  static {
    __name(this, "GuideTicketCreationResultMessageParser");
  }
  static CREATION_RESULT_OK = 0;
  static CREATION_RESULT_UNABLE_TO_REPORT = 1;
  static CREATION_RESULT_NO_CHATLOG_FOUND = 2;
  static CREATION_RESULT_BULLY_ALREADY_REPORTED = 3;
  _result = -1;
  flush() {
    this._result = -1;
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readInteger();
    return true;
  }
  get localizationCode() {
    switch (this._result) {
      case GuideTicketCreationResultMessageParser.CREATION_RESULT_OK:
        return "sent";
      case GuideTicketCreationResultMessageParser.CREATION_RESULT_UNABLE_TO_REPORT:
        return "blocked";
      case GuideTicketCreationResultMessageParser.CREATION_RESULT_NO_CHATLOG_FOUND:
        return "nochat";
      case GuideTicketCreationResultMessageParser.CREATION_RESULT_BULLY_ALREADY_REPORTED:
        return "alreadyreported";
      default:
        return "invalid";
    }
  }
};
