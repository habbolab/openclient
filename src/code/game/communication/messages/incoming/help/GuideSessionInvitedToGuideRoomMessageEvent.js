var GuideSessionInvitedToGuideRoomMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionInvitedToGuideRoomMessageEvent");
  }
  constructor(e) {
    super(e, GuideSessionInvitedToGuideRoomMessageParser);
  }
};
