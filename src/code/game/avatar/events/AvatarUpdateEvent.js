var AvatarUpdateEvent = class AvatarUpdateEvent extends FlashEvent {
  static {
    __name(this, "AvatarUpdateEvent");
  }
  static AVATAR_FIGURE_UPDATED = "AVATAR_FIGURE_UPDATED";
  _figure;
  constructor(e, t = false, r = false) {
    super(AvatarUpdateEvent.AVATAR_FIGURE_UPDATED, t, r);
    this._figure = e;
  }
  get figure() {
    return this._figure;
  }
};
