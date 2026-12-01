var GuildBadgeSettings = class {
  static {
    __name(this, "GuildBadgeSettings");
  }
  partId;
  colorId;
  position;
  constructor(e) {
    this.partId = e.readInteger();
    this.colorId = e.readInteger();
    this.position = e.readInteger();
  }
};
