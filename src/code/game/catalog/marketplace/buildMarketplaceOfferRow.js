function buildMarketplaceOfferRow(catalog, isEmbedded) {
  let assetByName = catalog.assets.getAssetByName(
    isEmbedded ? "marketplace_offer_row" : "marketplace_offer_row_legacy",
  );
  let xml = assetByName instanceof XmlAsset ? assetByName.content : null;
  let row = xml == null ? null : catalog.windowManager.buildFromXML(xml);
  return row instanceof ContainerController
    ? (row.parent instanceof ContainerController && row.parent.removeChild(row), row)
    : (row?.dispose(), null);
}
__name(buildMarketplaceOfferRow, "buildMarketplaceOfferRow");
function PooledChatBubble(roomEngine, offer, listener) {
  let furniType = offer.isNft ? offer.nftFurniType : offer.furniType;
  return furniType === MarketPlaceOfferData.TYPE_FLOOR
    ? (roomEngine?.getFurnitureIcon(offer.furniId, listener) ?? null)
    : furniType === MarketPlaceOfferData.TYPE_WALL
      ? (roomEngine?.getWallItemIcon(offer.furniId, listener, offer.extraData) ?? null)
      : null;
}
__name(PooledChatBubble, "PooledChatBubble_");
function drawMarketplaceItemImage(row, image) {
  let childByName = row.findChildByName("item_image");
  if (!(childByName instanceof BitmapWrapperController)) return;
  let bitmapData = new BitmapData(childByName.width, childByName.height, true, 0);
  let flashPoint = new FlashPoint((childByName.width - image.width) / 2, (childByName.height - image.height) / 2);
  bitmapData.copyPixels(image, image.rect, flashPoint);
  childByName.disposesBitmap = true;
  childByName.bitmap = bitmapData;
}
__name(drawMarketplaceItemImage, "drawMarketplaceItemImage");
