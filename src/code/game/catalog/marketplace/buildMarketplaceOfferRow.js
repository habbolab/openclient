function buildMarketplaceOfferRow(i, e) {
  let assetByName = i.assets.getAssetByName(e ? "marketplace_offer_row" : "marketplace_offer_row_legacy");
  let r = assetByName instanceof XmlAsset ? assetByName.content : null;
  let a = r == null ? null : i.windowManager.buildFromXML(r);
  return a instanceof ContainerController
    ? (a.parent instanceof ContainerController && a.parent.removeChild(a), a)
    : (a?.dispose(), null);
}
__name(buildMarketplaceOfferRow, "buildMarketplaceOfferRow");
function PooledChatBubble(i, e, t) {
  let r = e.isNft ? e.nftFurniType : e.furniType;
  return r === MarketPlaceOfferData.TYPE_FLOOR
    ? (i?.getFurnitureIcon(e.furniId, t) ?? null)
    : r === MarketPlaceOfferData.TYPE_WALL
      ? (i?.getWallItemIcon(e.furniId, t, e.extraData) ?? null)
      : null;
}
__name(PooledChatBubble, "PooledChatBubble_");
function drawMarketplaceItemImage(i, e) {
  let childByName = i.findChildByName("item_image");
  if (!(childByName instanceof BitmapWrapperController)) return;
  let bitmapData = new BitmapData(childByName.width, childByName.height, true, 0);
  let flashPoint = new FlashPoint((childByName.width - e.width) / 2, (childByName.height - e.height) / 2);
  bitmapData.copyPixels(e, e.rect, flashPoint);
  childByName.disposesBitmap = true;
  childByName.bitmap = bitmapData;
}
__name(drawMarketplaceItemImage, "drawMarketplaceItemImage");
