var ExtraInfoBonusAchievementItem = class extends ExtraInfoListItem {
  constructor(t, r, a) {
    super(null, t, r, ExtraInfoListItem.ALIGN_TOP);
    this._catalog = a;
  }
  static {
    __name(this, "ExtraInfoBonusAchievementItem");
  }
  _window = null;
  getRenderedWindow() {
    if (this._window == null) {
      this._window = this._catalog.utils.createWindow("discountPromoItem");
      let t = this._window?.findChildByName("promo_text");
      if (t != null) {
        t.caption = this.data.achievementCode;
      }
    }
    return this._window;
  }
};
