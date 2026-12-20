var GuildBadgeSettings = class {
  static {
    __name(this, "GuildBadgeSettings");
  }
  partId;
  colorId;
  position;
  constructor(wrapper) {
    this.partId = wrapper.readInteger();
    this.colorId = wrapper.readInteger();
    this.position = wrapper.readInteger();
  }
};
