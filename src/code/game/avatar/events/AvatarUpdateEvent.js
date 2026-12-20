var AvatarUpdateEvent = class AvatarUpdateEvent extends FlashEvent {
  static {
    __name(this, "AvatarUpdateEvent");
  }
  static AVATAR_FIGURE_UPDATED = "AVATAR_FIGURE_UPDATED";
  _figure;
  constructor(figure, bubbles = false, cancelable = false) {
    super(AvatarUpdateEvent.AVATAR_FIGURE_UPDATED, bubbles, cancelable);
    this._figure = figure;
  }
  get figure() {
    return this._figure;
  }
};
