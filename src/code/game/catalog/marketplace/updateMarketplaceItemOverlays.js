function updateMarketplaceItemOverlays(row, offer) {
  let uniqueSerialNumber = offer.stuffData?.uniqueSerialNumber ?? 0;
  let childByName = row.findChildByName("unique_item_background_bitmap");
  if (childByName != null) {
    childByName.visible = uniqueSerialNumber > 0;
  }
  let childByName2 = row.findChildByName("unique_item_overlay_widget");
  if (childByName2 instanceof WidgetWindowController) {
    let widget = childByName2.widget;
    if (widget != null && "serialNumber" in widget && "animated" in widget) {
      if (uniqueSerialNumber > 0) {
        widget.serialNumber = uniqueSerialNumber;
      }
      if (widget.animated !== uniqueSerialNumber > 0) {
        widget.animated = uniqueSerialNumber > 0;
      }
      childByName2.visible = uniqueSerialNumber > 0;
    }
  }
  let rarityLevel = offer.stuffData?.rarityLevel ?? -1;
  let childByName3 = row.findChildByName("rarity_item_overlay_widget");
  if (childByName3 instanceof WidgetWindowController) {
    let widget = childByName3.widget;
    if (widget != null && "rarityLevel" in widget) {
      if (rarityLevel >= 0) {
        widget.rarityLevel = rarityLevel;
      }
      childByName3.visible = rarityLevel >= 0;
    }
  }
}
__name(updateMarketplaceItemOverlays, "updateMarketplaceItemOverlays");
function updateItemUsageState(row, offer, localization) {
  let childByName = row.findChildByName("item_usage_state");
  if (childByName instanceof TextController) {
    childByName.visible = offer.isUsable;
    childByName.caption = offer.isUsable
      ? (localization?.getLocalization(
          offer.isUsed ? "catalog.marketplace.offer.used" : "catalog.marketplace.offer.unused",
        ) ?? "")
      : "";
    childByName.textColor = offer.isUsed ? 4291559424 : 4280195897;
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
