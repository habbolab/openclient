var ShoreMaskCreatorUtility = class ShoreMaskCreatorUtility {
  static {
    __name(this, "ShoreMaskCreatorUtility");
  }
  static OUTER_CUT = 0;
  static STRAIGHT_CUT = 1;
  static INNER_CUT = 2;
  static CUT_TYPE_COUNT = 3;
  static MASK_COLOR_TRANSPARENT = 0;
  static MASK_COLOR_SOLID = 4294967295;
  static createEmptyMask(e, t) {
    return new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
  }
  static getInstanceMaskName(e, t) {
    return `instance_mask_${e}_${t}`;
  }
  static getBorderType(e, t) {
    return e + t * ShoreMaskCreatorUtility.CUT_TYPE_COUNT;
  }
  static getInstanceMask(e, t, graphicAssetCollection, graphicAsset) {
    if (graphicAssetCollection == null) return null;
    let instanceMaskName = ShoreMaskCreatorUtility.getInstanceMaskName(e, t);
    let o = graphicAssetCollection.getAsset(instanceMaskName);
    if (o == null) {
      let width = graphicAsset?.width ?? 0;
      let height = graphicAsset?.height ?? 0;
      if (width > 0 && height > 0) {
        graphicAssetCollection.addAsset(
          instanceMaskName,
          new BitmapData(width, height, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT),
          false,
          graphicAsset?.offsetX ?? 0,
          graphicAsset?.offsetY ?? 0,
        );
        o = graphicAssetCollection.getAsset(instanceMaskName);
      }
    }
    return o;
  }
  static disposeInstanceMask(e, t, graphicAssetCollection) {
    graphicAssetCollection?.disposeAsset(ShoreMaskCreatorUtility.getInstanceMaskName(e, t));
  }
  static createShoreMask2x2(bitmapData, t, r, a, graphicAssetCollection) {
    bitmapData.fillRect(bitmapData.rect, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    if (graphicAssetCollection == null) return bitmapData;
    for (let i = 0; i < r.length; i++) {
      if (!r[i]) continue;
      let content = graphicAssetCollection.getAsset(`mask_${t}_${i}_${a[i]}`)?.asset?.content;
      if (content != null) {
        bitmapData.copyPixels(content, content.rect, new FlashPoint(0, 0), content, new FlashPoint(0, 0), true);
      }
    }
    return bitmapData;
  }
  static initializeShoreMasks(e, graphicAssetCollection, graphicAsset) {
    if (graphicAssetCollection == null) return false;
    let a = `masks_done_${e}`;
    if (graphicAssetCollection.getAsset(a) != null) return true;
    let width = graphicAsset?.width ?? 0;
    let height = graphicAsset?.height ?? 0;
    if (width <= 0 || height <= 0) return false;
    let d = [
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    let c = [
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    for (let f = 0; f < d.length && f < c.length; f++) {
      let maskLeft = ShoreMaskCreatorUtility.createMaskLeft(width, height);
      ShoreMaskCreatorUtility.cutLeftMask(maskLeft, e, d[f], c[f]);
      ShoreMaskCreatorUtility.storeLeftMask(graphicAssetCollection, maskLeft, e, d[f], c[f]);
      let maskRight = ShoreMaskCreatorUtility.createMaskRight(width, height);
      ShoreMaskCreatorUtility.cutRightMask(maskRight, e, c[f], d[f]);
      ShoreMaskCreatorUtility.storeRightMask(graphicAssetCollection, maskRight, e, c[f], d[f]);
    }
    graphicAssetCollection.addAsset(a, new BitmapData(1, 1, true, 0), false);
    return true;
  }
  static createMaskLeft(e, t) {
    let bitmapData = new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillTopLeftCorner(
      bitmapData,
      bitmapData.width / 2,
      bitmapData.height / 2 - 1,
      1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return bitmapData;
  }
  static cutLeftMask(bitmapData, t, r, a) {
    if (r === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(bitmapData, t, false);
    } else {
      if (r === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(bitmapData, t, true);
      }
    }
    if (a === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskInnerCorner(bitmapData, t);
    }
  }
  static cutLeftMaskOuterCorner(bitmapData, t, r) {
    let a = bitmapData.height / 2 - t / 2;
    let s = bitmapData.width / 2;
    if (r) {
      bitmapData.fillRect(
        new FlashRectangle(s, 0, bitmapData.width, a),
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    } else {
      ShoreMaskCreatorUtility.fillTopLeftCorner(
        bitmapData,
        s,
        a - 1,
        1,
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    }
  }
  static cutLeftMaskInnerCorner(bitmapData, t) {
    let r = bitmapData.width / 2 + t / 2;
    bitmapData.fillRect(
      new FlashRectangle(r, 0, bitmapData.width, bitmapData.height / 2),
      ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
    );
  }
  static createMaskRight(e, t) {
    let bitmapData = new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillBottomRightCorner(
      bitmapData,
      bitmapData.width / 2 + 1,
      bitmapData.height / 2 - 1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return bitmapData;
  }
  static cutRightMask(bitmapData, t, r, a) {
    if (a === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskOuterCorner(bitmapData, t, false);
    } else {
      if (a === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutRightMaskOuterCorner(bitmapData, t, true);
      }
    }
    if (r === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskInnerCorner(bitmapData, t);
    }
  }
  static cutRightMaskInnerCorner(bitmapData, t) {
    let r = bitmapData.width / 2 + t / 2;
    bitmapData.fillRect(
      new FlashRectangle(r, 0, bitmapData.width, bitmapData.height / 2 - t / 4),
      ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
    );
  }
  static cutRightMaskOuterCorner(bitmapData, t, r) {
    let a = bitmapData.height / 2;
    let s = bitmapData.width / 2 + t;
    if (r) {
      bitmapData.fillRect(
        new FlashRectangle(s, 0, bitmapData.width, a),
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    } else {
      ShoreMaskCreatorUtility.fillBottomRightCorner(
        bitmapData,
        s + 1,
        a - 1,
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    }
  }
  static storeLeftMask(graphicAssetCollection, bitmapData, r, a, s) {
    graphicAssetCollection.addAsset(`mask_${r}_0_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, bitmapData, false);
    let flipVBitmapData = Rasterizer.getFlipVBitmapData(bitmapData);
    let flipHVBitmapData = Rasterizer.getFlipHVBitmapData(bitmapData);
    let flipHBitmapData = Rasterizer.getFlipHBitmapData(bitmapData);
    if (flipVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_3_${ShoreMaskCreatorUtility.getBorderType(s, a)}`,
        flipVBitmapData,
        false,
      );
    }
    if (flipHVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_4_${ShoreMaskCreatorUtility.getBorderType(a, s)}`,
        flipHVBitmapData,
        false,
      );
    }
    if (flipHBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_7_${ShoreMaskCreatorUtility.getBorderType(s, a)}`,
        flipHBitmapData,
        false,
      );
    }
  }
  static storeRightMask(graphicAssetCollection, bitmapData, r, a, s) {
    graphicAssetCollection.addAsset(`mask_${r}_1_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, bitmapData, false);
    let flipVBitmapData = Rasterizer.getFlipVBitmapData(bitmapData);
    let flipHVBitmapData = Rasterizer.getFlipHVBitmapData(bitmapData);
    let flipHBitmapData = Rasterizer.getFlipHBitmapData(bitmapData);
    if (flipVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_2_${ShoreMaskCreatorUtility.getBorderType(s, a)}`,
        flipVBitmapData,
        false,
      );
    }
    if (flipHVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_5_${ShoreMaskCreatorUtility.getBorderType(a, s)}`,
        flipHVBitmapData,
        false,
      );
    }
    if (flipHBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${r}_6_${ShoreMaskCreatorUtility.getBorderType(s, a)}`,
        flipHBitmapData,
        false,
      );
    }
  }
  static fillTopLeftCorner(bitmapData, t, r, a, s) {
    let o = t;
    let d = r;
    let c = a;
    for (; d >= 0;) {
      for (let j = d; j >= 0; j--) bitmapData.setPixel32(o, j, s);
      c++;
      if (c >= 2) {
        d--;
        c = 0;
      }
      o++;
    }
  }
  static fillBottomRightCorner(bitmapData, t, r, a) {
    let s = t;
    let o = r;
    for (; s < bitmapData.width;) {
      for (let j = s; j < bitmapData.width; j++) bitmapData.setPixel32(j, o, a);
      o--;
      s += 2;
    }
  }
};
