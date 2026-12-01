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
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.baseParts.push(new BadgePartData(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.layerParts.push(new BadgePartData(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.badgeColors.push(new GuildColorData(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.guildPrimaryColors.push(new GuildColorData(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.guildSecondaryColors.push(new GuildColorData(e));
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
  findClosestColor(e, t) {
    let r = ColorConverter.rgb2CieLab(e.color);
    let a = 0;
    let s = Number.MAX_VALUE;
    for (let o = 0; o < t.length; o++) {
      let d = ColorConverter.rgb2CieLab(t[o].color);
      let c = Math.pow(r.x - d.x, 2) + Math.pow(r.y - d.y, 2) + Math.pow(r.z - d.z, 2);
      if (c < s) {
        s = c;
        a = o;
      }
    }
    return t[a].id;
  }
};
