var GuildEditorData = class {
  static {
    __name(this, "GuildEditorData");
  }
  baseParts = [];
  layerParts = [];
  badgeColors = [];
  guildPrimaryColors = [];
  guildSecondaryColors = [];
  // patch 071-badge-backgrounds-as-symbols
  get symbolParts() {
    return [...this.layerParts, ...this.baseParts];
  }
  // end patch 071-badge-backgrounds-as-symbols
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.baseParts.push(new BadgePartData(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.layerParts.push(new BadgePartData(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.badgeColors.push(new GuildColorData(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.guildPrimaryColors.push(new GuildColorData(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.guildSecondaryColors.push(new GuildColorData(wrapper));
  }
  findMatchingPrimaryColorId(e) {
    return e < 0 || this.badgeColors.length <= 0 || e >= this.badgeColors.length || this.guildPrimaryColors.length <= 0
      ? 0
      : this.findClosestColor(this.badgeColors[e], this.guildPrimaryColors);
  }
  findMatchingSecondaryColorId(e) {
    return e < 0 ||
      this.badgeColors.length <= 0 ||
      e >= this.badgeColors.length ||
      this.guildSecondaryColors.length <= 0
      ? 0
      : this.findClosestColor(this.badgeColors[e], this.guildSecondaryColors);
  }
  findClosestColor(guildColorData, t) {
    let r = ColorConverter.rgb2CieLab(guildColorData.color);
    let a = 0;
    let s = Number.MAX_VALUE;
    for (let i = 0; i < t.length; i++) {
      let d = ColorConverter.rgb2CieLab(t[i].color);
      let c = Math.pow(r.x - d.x, 2) + Math.pow(r.y - d.y, 2) + Math.pow(r.z - d.z, 2);
      if (c < s) {
        s = c;
        a = i;
      }
    }
    return t[a].id;
  }
};
