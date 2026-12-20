var BadgeImageReadyEvent = class BadgeImageReadyEvent extends FlashEvent {
  static {
    __name(this, "BadgeImageReadyEvent");
  }
  static BADGE_READY = "BIRE_BADGE_IMAGE_READY";
  _badgeId;
  _image;
  constructor(badgeId, image, bubbles = false, cancelable = false) {
    super(BadgeImageReadyEvent.BADGE_READY, bubbles, cancelable);
    this._badgeId = badgeId;
    this._image = image;
  }
  get badgeId() {
    return this._badgeId;
  }
  get badgeImage() {
    return this._image;
  }
};
