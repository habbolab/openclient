function updateMarketplaceItemOverlays(row, offer) {
  let uniqueSerialNumber = offer.stuffData?.uniqueSerialNumber ?? 0;
  let uniqueItemBackgroundBitmap = row.findChildByName("unique_item_background_bitmap");
  if (uniqueItemBackgroundBitmap != null) {
    uniqueItemBackgroundBitmap.visible = uniqueSerialNumber > 0;
  }
  let uniqueItemOverlayWidget = row.findChildByName("unique_item_overlay_widget");
  if (uniqueItemOverlayWidget instanceof WidgetWindowController) {
    let widget = uniqueItemOverlayWidget.widget;
    if (widget != null && "serialNumber" in widget && "animated" in widget) {
      if (uniqueSerialNumber > 0) {
        widget.serialNumber = uniqueSerialNumber;
      }
      if (widget.animated !== uniqueSerialNumber > 0) {
        widget.animated = uniqueSerialNumber > 0;
      }
      uniqueItemOverlayWidget.visible = uniqueSerialNumber > 0;
    }
  }
  let rarityLevel = offer.stuffData?.rarityLevel ?? -1;
  let rarityItemOverlayWidget = row.findChildByName("rarity_item_overlay_widget");
  if (rarityItemOverlayWidget instanceof WidgetWindowController) {
    let widget = rarityItemOverlayWidget.widget;
    if (widget != null && "rarityLevel" in widget) {
      if (rarityLevel >= 0) {
        widget.rarityLevel = rarityLevel;
      }
      rarityItemOverlayWidget.visible = rarityLevel >= 0;
    }
  }
}
__name(updateMarketplaceItemOverlays, "updateMarketplaceItemOverlays");
function updateItemUsageState(row, offer, localization) {
  let itemUsageState = row.findChildByName("item_usage_state");
  if (itemUsageState instanceof TextController) {
    itemUsageState.visible = offer.isUsable;
    itemUsageState.caption = offer.isUsable
      ? (localization?.getLocalization(
          offer.isUsed ? "catalog.marketplace.offer.used" : "catalog.marketplace.offer.unused",
        ) ?? "")
      : "";
    itemUsageState.textColor = offer.isUsed ? 4291559424 : 4280195897;
  }
}
__name(updateItemUsageState, "updateItemUsageState");
function localizeWithParameter(localization, key, fallback, parameterName, value) {
  let localizationRaw = localization?.getLocalizationRaw(key);
  return (
    (localizationRaw?.raw && localizationRaw.raw !== key
      ? localizationRaw.getValueWithParameter(parameterName, value)
      : null) ?? fallback.replaceAll(`%${parameterName}%`, () => value)
  );
}
__name(localizeWithParameter, "localizeWithParameter");
