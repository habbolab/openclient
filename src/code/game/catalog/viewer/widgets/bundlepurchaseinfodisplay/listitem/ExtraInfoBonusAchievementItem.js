var ExtraInfoBonusAchievementItem = class extends ExtraInfoListItem {
  constructor(itemId, extraInfoItemData, catalog) {
    super(null, itemId, extraInfoItemData, ExtraInfoListItem.ALIGN_TOP);
    this._catalog = catalog;
  }
  static {
    __name(this, "ExtraInfoBonusAchievementItem");
  }
  _window = null;
  getRenderedWindow() {
    if (this._window == null) {
      this._window = this._catalog.utils.createWindow("discountPromoItem");
      let childByName = this._window?.findChildByName("promo_text");
      if (childByName != null) {
        childByName.caption = this.data.achievementCode;
      }
    }
    return this._window;
  }
};
