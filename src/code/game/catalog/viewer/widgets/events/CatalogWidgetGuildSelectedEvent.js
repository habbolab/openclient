var CatalogWidgetGuildSelectedEvent = class extends CatalogWidgetEvent {
  constructor(guildId, color1, color2, badgeCode) {
    super(CatalogWidgetEventEnum.GUILD_SELECTED);
    this._guildId = guildId;
    this._color1 = color1;
    this._color2 = color2;
    this._badgeCode = badgeCode;
  }
  static {
    __name(this, "CatalogWidgetGuildSelectedEvent");
  }
  static NO_GUILD_SELECTED = -1;
  get guildId() {
    return this._guildId;
  }
  get color1() {
    return this._color1;
  }
  get color2() {
    return this._color2;
  }
  get badgeCode() {
    return this._badgeCode;
  }
};
