var UpdateableExtraInfoListItem = class extends ExtraInfoListItem {
  static {
    __name(this, "UpdateableExtraInfoListItem");
  }
  constructor(bundlePurchaseExtraInfoWidget, t, extraInfoItemData, a = ExtraInfoListItem.ALIGN_TOP, s = false) {
    super(bundlePurchaseExtraInfoWidget, t, extraInfoItemData, a, s);
  }
  update(data) {
    this.data = data;
  }
};
