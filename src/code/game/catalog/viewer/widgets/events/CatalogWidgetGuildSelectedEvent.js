var CatalogWidgetGuildSelectedEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a, s) {
    super(CatalogWidgetEventEnum.GUILD_SELECTED);
    this._guildId = t;
    this._color1 = r;
    this._color2 = a;
    this._badgeCode = s;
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
