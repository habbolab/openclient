var GuideSessionInvitedToGuideRoomMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuideSessionInvitedToGuideRoomMessageEvent");
  }
  constructor(callback) {
    super(callback, GuideSessionInvitedToGuideRoomMessageParser);
  }
};
