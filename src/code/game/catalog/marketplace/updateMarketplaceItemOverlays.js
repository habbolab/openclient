function updateMarketplaceItemOverlays(i, e) {
  let t = e.stuffData?.uniqueSerialNumber ?? 0;
  let r = i.findChildByName("unique_item_background_bitmap");
  if (r != null) {
    r.visible = t > 0;
  }
  let a = i.findChildByName("unique_item_overlay_widget");
  if (a instanceof WidgetWindowController) {
    let d = a.widget;
    if (d != null && "serialNumber" in d && "animated" in d) {
      if (t > 0) {
        d.serialNumber = t;
      }
      if (d.animated !== t > 0) {
        d.animated = t > 0;
      }
      a.visible = t > 0;
    }
  }
  let s = e.stuffData?.rarityLevel ?? -1;
  let o = i.findChildByName("rarity_item_overlay_widget");
  if (o instanceof WidgetWindowController) {
    let d = o.widget;
    if (d != null && "rarityLevel" in d) {
      if (s >= 0) {
        d.rarityLevel = s;
      }
      o.visible = s >= 0;
    }
  }
}
__name(updateMarketplaceItemOverlays, "updateMarketplaceItemOverlays");
function updateItemUsageState(i, e, t) {
  let r = i.findChildByName("item_usage_state");
  if (r instanceof TextController) {
    r.visible = e.isUsable;
    r.caption = e.isUsable
      ? (t?.getLocalization(e.isUsed ? "catalog.marketplace.offer.used" : "catalog.marketplace.offer.unused") ?? "")
      : "";
    r.textColor = e.isUsed ? 4291559424 : 4280195897;
  }
}
__name(updateItemUsageState, "updateItemUsageState");
function localizeWithParameter(i, e, t, r, a) {
  let s = i?.getLocalizationRaw(e);
  return (s?.raw && s.raw !== e ? s.getValueWithParameter(r, a) : null) ?? t.replaceAll(`%${r}%`, () => a);
}
__name(localizeWithParameter, "localizeWithParameter");
