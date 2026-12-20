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
  findMatchingPrimaryColorId(colorId) {
    return colorId < 0 ||
      this.badgeColors.length <= 0 ||
      colorId >= this.badgeColors.length ||
      this.guildPrimaryColors.length <= 0
      ? 0
      : this.findClosestColor(this.badgeColors[colorId], this.guildPrimaryColors);
  }
  findMatchingSecondaryColorId(colorId) {
    return colorId < 0 ||
      this.badgeColors.length <= 0 ||
      colorId >= this.badgeColors.length ||
      this.guildSecondaryColors.length <= 0
      ? 0
      : this.findClosestColor(this.badgeColors[colorId], this.guildSecondaryColors);
  }
  findClosestColor(guildColorData, colors) {
    let lab = ColorConverter.rgb2CieLab(guildColorData.color);
    let closestIndex = 0;
    let minDistance = Number.MAX_VALUE;
    for (let i = 0; i < colors.length; i++) {
      let candidateLab = ColorConverter.rgb2CieLab(colors[i].color);
      let distance =
        Math.pow(lab.x - candidateLab.x, 2) + Math.pow(lab.y - candidateLab.y, 2) + Math.pow(lab.z - candidateLab.z, 2);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    return colors[closestIndex].id;
  }
};
