var AvatarSessionSwitchEvent = class AvatarSessionSwitchEvent extends FlashEvent {
  constructor(ticket) {
    super(AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH);
    this.ticket = ticket;
  }
  static {
    __name(this, "AvatarSessionSwitchEvent");
  }
  static AVATAR_SESSION_SWITCH = "classicAvatarSessionSwitch";
};
