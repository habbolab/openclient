var BadgeImageReadyEvent = class BadgeImageReadyEvent extends FlashEvent {
  static {
    __name(this, "BadgeImageReadyEvent");
  }
  static BADGE_READY = "BIRE_BADGE_IMAGE_READY";
  _badgeId;
  _image;
  constructor(e, t, r = false, a = false) {
    super(BadgeImageReadyEvent.BADGE_READY, r, a);
    this._badgeId = e;
    this._image = t;
  }
  get badgeId() {
    return this._badgeId;
  }
  get badgeImage() {
    return this._image;
  }
};
