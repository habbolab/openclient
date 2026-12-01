var CreditTradingItem = class CreditTradingItem extends GroupItem {
  constructor(t, r, a, s) {
    super(
      t,
      0,
      FurniCategory.CREDIT_FURNI,
      a,
      false,
      new LegacyStuffData(),
      Number.NaN,
      CreditTradingItem.getCreditItemIcon(r),
      false,
      "center",
    );
    this._assets = r;
    this._creditValue = s;
  }
  static {
    __name(this, "CreditTradingItem");
  }
  static CREDITS_THUMB_WINDOW_LAYOUT = "inventory_thumb_credits_xml";
  dispose() {
    this._assets = null;
    super.dispose();
  }
  getItemTooltipText() {
    return "${purse_coins}";
  }
  getTotalCreditValue() {
    return this._creditValue;
  }
  get isGroupable() {
    return true;
  }
  getTotalCount() {
    return this.getTotalCreditValue();
  }
  getUnlockedCount() {
    return this.getTotalCreditValue();
  }
  getMinimumItemsToShowCounter() {
    return 1;
  }
  createWindow() {
    this._window = this._model.createItemWindow(CreditTradingItem.CREDITS_THUMB_WINDOW_LAYOUT);
  }
  static getCreditItemIcon(t) {
    return t?.getAssetByName("inventory_furni_icon_credits")?.content?.clone() ?? null;
  }
};
