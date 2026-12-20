var LimitedItemOverlayNumberBitmapGenerator = class LimitedItemOverlayNumberBitmapGenerator {
  static {
    __name(this, "LimitedItemOverlayNumberBitmapGenerator");
  }
  static GLYPH_ASSET_PREFIX = "unique_item_number_glyph_";
  static createBitmap(assetLibraryCollection, number, width, height) {
    let bitmapData = new BitmapData(width, height, true, 0);
    if (number < 0 || number > 999999) return bitmapData;
    let ones = number % 10;
    let tens = Math.floor(number / 10) % 10;
    let hundreds = Math.floor(number / 100) % 10;
    let thousands = Math.floor(number / 1e3) % 10;
    let tenThousands = Math.floor(number / 1e4) % 10;
    let hundredThousands = Math.floor(number / 1e5) % 10;
    let glyphAssets = [];
    let totalWidth = 0;
    let addGlyph = __name((digit) => {
      let assetByName = assetLibraryCollection.getAssetByName(
        `${LimitedItemOverlayNumberBitmapGenerator.GLYPH_ASSET_PREFIX}${digit}`,
      );
      if (assetByName != null) {
        glyphAssets.push(assetByName);
        totalWidth += assetByName.rectangle.width;
      }
    }, "glyphBitmap");
    if (hundredThousands > 0) {
      addGlyph(hundredThousands);
    }
    if (hundredThousands > 0 || tenThousands > 0) {
      addGlyph(tenThousands);
    }
    if (hundredThousands > 0 || tenThousands > 0 || thousands > 0) {
      addGlyph(thousands);
    }
    if (hundredThousands > 0 || tenThousands > 0 || thousands > 0 || hundreds > 0) {
      addGlyph(hundreds);
    }
    if (hundredThousands > 0 || tenThousands > 0 || thousands > 0 || hundreds > 0 || tens > 0) {
      addGlyph(tens);
    }
    addGlyph(ones);
    totalWidth -= 1;
    let flashPoint = new FlashPoint((width - totalWidth) / 2, 0);
    for (let glyphAsset of glyphAssets) {
      let content = glyphAsset.content;
      if (content != null) {
        bitmapData.copyPixels(content, glyphAsset.rectangle, flashPoint);
        flashPoint.x += glyphAsset.rectangle.width;
      }
    }
    return bitmapData;
  }
};
