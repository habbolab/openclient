var GuildColorData = class {
  static {
    __name(this, "GuildColorData");
  }
  id;
  color;
  constructor(wrapper) {
    this.id = wrapper.readInteger();
    this.color = Number.parseInt(wrapper.readString(), 16) >>> 0;
  }
  get red() {
    return (this.color >> 16) & 255;
  }
  get green() {
    return (this.color >> 8) & 255;
  }
  get blue() {
    return this.color & 255;
  }
};
