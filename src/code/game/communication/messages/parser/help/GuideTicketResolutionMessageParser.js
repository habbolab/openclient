var GuideTicketResolutionMessageParser = class GuideTicketResolutionMessageParser {
  static {
    __name(this, "GuideTicketResolutionMessageParser");
  }
  static RESOLUTION_GUARDIANS_TOOK_ACTION = 0;
  static RESOLUTION_FORWARDED_TO_MODERATORS = 1;
  static RESOLUTION_REPORTER_IS_ABUSIVE = 2;
  _resolution = -1;
  flush() {
    this._resolution = -1;
    return true;
  }
  parse(wrapper) {
    this._resolution = wrapper.readInteger();
    return true;
  }
  get localizationCode() {
    return this._resolution === GuideTicketResolutionMessageParser.RESOLUTION_GUARDIANS_TOOK_ACTION ||
      this._resolution === GuideTicketResolutionMessageParser.RESOLUTION_FORWARDED_TO_MODERATORS
      ? "valid"
      : "invalid";
  }
};
