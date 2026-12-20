var UpdateableExtraInfoListItem = class extends ExtraInfoListItem {
  static {
    __name(this, "UpdateableExtraInfoListItem");
  }
  constructor(
    bundlePurchaseExtraInfoWidget,
    itemId,
    extraInfoItemData,
    alignment = ExtraInfoListItem.ALIGN_TOP,
    alwaysOnTop = false,
  ) {
    super(bundlePurchaseExtraInfoWidget, itemId, extraInfoItemData, alignment, alwaysOnTop);
  }
  update(data) {
    this.data = data;
  }
};
