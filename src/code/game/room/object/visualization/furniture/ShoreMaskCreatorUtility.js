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
  static createEmptyMask(width, height) {
    return new BitmapData(width, height, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
  }
  static getInstanceMaskName(instanceId, size) {
    return `instance_mask_${instanceId}_${size}`;
  }
  static getBorderType(firstCut, secondCut) {
    return firstCut + secondCut * ShoreMaskCreatorUtility.CUT_TYPE_COUNT;
  }
  static getInstanceMask(instanceId, size, graphicAssetCollection, graphicAsset) {
    if (graphicAssetCollection == null) return null;
    let instanceMaskName = ShoreMaskCreatorUtility.getInstanceMaskName(instanceId, size);
    let instanceMask = graphicAssetCollection.getAsset(instanceMaskName);
    if (instanceMask == null) {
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
        instanceMask = graphicAssetCollection.getAsset(instanceMaskName);
      }
    }
    return instanceMask;
  }
  static disposeInstanceMask(instanceId, size, graphicAssetCollection) {
    graphicAssetCollection?.disposeAsset(ShoreMaskCreatorUtility.getInstanceMaskName(instanceId, size));
  }
  static createShoreMask2x2(bitmapData, size, borderFlags, borderCutTypes, graphicAssetCollection) {
    bitmapData.fillRect(bitmapData.rect, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    if (graphicAssetCollection == null) return bitmapData;
    for (let i = 0; i < borderFlags.length; i++) {
      if (!borderFlags[i]) continue;
      let content = graphicAssetCollection.getAsset(`mask_${size}_${i}_${borderCutTypes[i]}`)?.asset?.content;
      if (content != null) {
        bitmapData.copyPixels(content, content.rect, new FlashPoint(0, 0), content, new FlashPoint(0, 0), true);
      }
    }
    return bitmapData;
  }
  static initializeShoreMasks(size, graphicAssetCollection, graphicAsset) {
    if (graphicAssetCollection == null) return false;
    let doneAssetName = `masks_done_${size}`;
    if (graphicAssetCollection.getAsset(doneAssetName) != null) return true;
    let width = graphicAsset?.width ?? 0;
    let height = graphicAsset?.height ?? 0;
    if (width <= 0 || height <= 0) return false;
    let leftCuts = [
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    let rightCuts = [
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    for (let index = 0; index < leftCuts.length && index < rightCuts.length; index++) {
      let maskLeft = ShoreMaskCreatorUtility.createMaskLeft(width, height);
      ShoreMaskCreatorUtility.cutLeftMask(maskLeft, size, leftCuts[index], rightCuts[index]);
      ShoreMaskCreatorUtility.storeLeftMask(graphicAssetCollection, maskLeft, size, leftCuts[index], rightCuts[index]);
      let maskRight = ShoreMaskCreatorUtility.createMaskRight(width, height);
      ShoreMaskCreatorUtility.cutRightMask(maskRight, size, rightCuts[index], leftCuts[index]);
      ShoreMaskCreatorUtility.storeRightMask(
        graphicAssetCollection,
        maskRight,
        size,
        rightCuts[index],
        leftCuts[index],
      );
    }
    graphicAssetCollection.addAsset(doneAssetName, new BitmapData(1, 1, true, 0), false);
    return true;
  }
  static createMaskLeft(width, height) {
    let bitmapData = new BitmapData(width, height, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillTopLeftCorner(
      bitmapData,
      bitmapData.width / 2,
      bitmapData.height / 2 - 1,
      1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return bitmapData;
  }
  static cutLeftMask(bitmapData, size, outerCut, innerCut) {
    if (outerCut === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(bitmapData, size, false);
    } else {
      if (outerCut === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(bitmapData, size, true);
      }
    }
    if (innerCut === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskInnerCorner(bitmapData, size);
    }
  }
  static cutLeftMaskOuterCorner(bitmapData, size, isInnerCut) {
    let cutBottom = bitmapData.height / 2 - size / 2;
    let centerX = bitmapData.width / 2;
    if (isInnerCut) {
      bitmapData.fillRect(
        new FlashRectangle(centerX, 0, bitmapData.width, cutBottom),
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    } else {
      ShoreMaskCreatorUtility.fillTopLeftCorner(
        bitmapData,
        centerX,
        cutBottom - 1,
        1,
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    }
  }
  static cutLeftMaskInnerCorner(bitmapData, size) {
    let cutX = bitmapData.width / 2 + size / 2;
    bitmapData.fillRect(
      new FlashRectangle(cutX, 0, bitmapData.width, bitmapData.height / 2),
      ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
    );
  }
  static createMaskRight(width, height) {
    let bitmapData = new BitmapData(width, height, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillBottomRightCorner(
      bitmapData,
      bitmapData.width / 2 + 1,
      bitmapData.height / 2 - 1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return bitmapData;
  }
  static cutRightMask(bitmapData, size, innerCut, outerCut) {
    if (outerCut === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskOuterCorner(bitmapData, size, false);
    } else {
      if (outerCut === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutRightMaskOuterCorner(bitmapData, size, true);
      }
    }
    if (innerCut === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskInnerCorner(bitmapData, size);
    }
  }
  static cutRightMaskInnerCorner(bitmapData, size) {
    let cutX = bitmapData.width / 2 + size / 2;
    bitmapData.fillRect(
      new FlashRectangle(cutX, 0, bitmapData.width, bitmapData.height / 2 - size / 4),
      ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
    );
  }
  static cutRightMaskOuterCorner(bitmapData, size, isInnerCut) {
    let halfHeight = bitmapData.height / 2;
    let cutX = bitmapData.width / 2 + size;
    if (isInnerCut) {
      bitmapData.fillRect(
        new FlashRectangle(cutX, 0, bitmapData.width, halfHeight),
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    } else {
      ShoreMaskCreatorUtility.fillBottomRightCorner(
        bitmapData,
        cutX + 1,
        halfHeight - 1,
        ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT,
      );
    }
  }
  static storeLeftMask(graphicAssetCollection, bitmapData, size, firstCut, secondCut) {
    graphicAssetCollection.addAsset(
      `mask_${size}_0_${ShoreMaskCreatorUtility.getBorderType(firstCut, secondCut)}`,
      bitmapData,
      false,
    );
    let flipVBitmapData = Rasterizer.getFlipVBitmapData(bitmapData);
    let flipHVBitmapData = Rasterizer.getFlipHVBitmapData(bitmapData);
    let flipHBitmapData = Rasterizer.getFlipHBitmapData(bitmapData);
    if (flipVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_3_${ShoreMaskCreatorUtility.getBorderType(secondCut, firstCut)}`,
        flipVBitmapData,
        false,
      );
    }
    if (flipHVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_4_${ShoreMaskCreatorUtility.getBorderType(firstCut, secondCut)}`,
        flipHVBitmapData,
        false,
      );
    }
    if (flipHBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_7_${ShoreMaskCreatorUtility.getBorderType(secondCut, firstCut)}`,
        flipHBitmapData,
        false,
      );
    }
  }
  static storeRightMask(graphicAssetCollection, bitmapData, size, firstCut, secondCut) {
    graphicAssetCollection.addAsset(
      `mask_${size}_1_${ShoreMaskCreatorUtility.getBorderType(firstCut, secondCut)}`,
      bitmapData,
      false,
    );
    let flipVBitmapData = Rasterizer.getFlipVBitmapData(bitmapData);
    let flipHVBitmapData = Rasterizer.getFlipHVBitmapData(bitmapData);
    let flipHBitmapData = Rasterizer.getFlipHBitmapData(bitmapData);
    if (flipVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_2_${ShoreMaskCreatorUtility.getBorderType(secondCut, firstCut)}`,
        flipVBitmapData,
        false,
      );
    }
    if (flipHVBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_5_${ShoreMaskCreatorUtility.getBorderType(firstCut, secondCut)}`,
        flipHVBitmapData,
        false,
      );
    }
    if (flipHBitmapData != null) {
      graphicAssetCollection.addAsset(
        `mask_${size}_6_${ShoreMaskCreatorUtility.getBorderType(secondCut, firstCut)}`,
        flipHBitmapData,
        false,
      );
    }
  }
  static fillTopLeftCorner(bitmapData, startX, startY, startStep, color) {
    let x = startX;
    let y = startY;
    let step = startStep;
    for (; y >= 0;) {
      for (let j = y; j >= 0; j--) bitmapData.setPixel32(x, j, color);
      step++;
      if (step >= 2) {
        y--;
        step = 0;
      }
      x++;
    }
  }
  static fillBottomRightCorner(bitmapData, startX, startY, color) {
    let x = startX;
    let y = startY;
    for (; x < bitmapData.width;) {
      for (let j = x; j < bitmapData.width; j++) bitmapData.setPixel32(j, y, color);
      y--;
      x += 2;
    }
  }
};
