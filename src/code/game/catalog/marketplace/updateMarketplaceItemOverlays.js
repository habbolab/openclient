function updateMarketplaceItemOverlays(i, e) {
  let uniqueSerialNumber = e.stuffData?.uniqueSerialNumber ?? 0;
  let childByName = i.findChildByName("unique_item_background_bitmap");
  if (childByName != null) {
    childByName.visible = uniqueSerialNumber > 0;
  }
  let childByName2 = i.findChildByName("unique_item_overlay_widget");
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
  let rarityLevel = e.stuffData?.rarityLevel ?? -1;
  let childByName3 = i.findChildByName("rarity_item_overlay_widget");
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
function updateItemUsageState(i, e, t) {
  let childByName = i.findChildByName("item_usage_state");
  if (childByName instanceof TextController) {
    childByName.visible = e.isUsable;
    childByName.caption = e.isUsable
      ? (t?.getLocalization(e.isUsed ? "catalog.marketplace.offer.used" : "catalog.marketplace.offer.unused") ?? "")
      : "";
    childByName.textColor = e.isUsed ? 4291559424 : 4280195897;
  }
}
__name(updateItemUsageState, "updateItemUsageState");
function localizeWithParameter(i, e, t, r, a) {
  let localizationRaw = i?.getLocalizationRaw(e);
  return (
    (localizationRaw?.raw && localizationRaw.raw !== e ? localizationRaw.getValueWithParameter(r, a) : null) ??
    t.replaceAll(`%${r}%`, () => a)
  );
}
__name(localizeWithParameter, "localizeWithParameter");
