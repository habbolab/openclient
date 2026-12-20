var VariableFxBitmapComposer = class VariableFxBitmapComposer {
  constructor(bitmapData) {
    this._bitmapData = bitmapData;
  }
  static {
    __name(this, "VariableFxBitmapComposer");
  }
  get bitmapData() {
    return this._bitmapData;
  }
  clear(color) {
    this.fillRect(0, 0, this._bitmapData.width, this._bitmapData.height, color);
  }
  fillRect(x, y, width, height, color) {
    let targetBounds = this.getTargetBounds(x, y, width, height);
    if (!(targetBounds.left >= targetBounds.right || targetBounds.top >= targetBounds.bottom)) {
      this._bitmapData.fillRect(
        new FlashRectangle(
          targetBounds.left,
          targetBounds.top,
          targetBounds.right - targetBounds.left,
          targetBounds.bottom - targetBounds.top,
        ),
        color,
      );
    }
  }
  drawLayer(bitmapData, x, y, blendMode = BlendMode.NORMAL, opacity = 255, variableFxClipRect = null) {
    this.drawBitmap(bitmapData, x, y, blendMode, opacity, variableFxClipRect);
  }
  drawTintedLayer(bitmapData, x, y, tintColor, blendMode = BlendMode.NORMAL, opacity = 255, variableFxClipRect = null) {
    this._bitmapData.draw(
      bitmapData,
      new FlashMatrix(1, 0, 0, 1, x | 0, y | 0),
      this.createTintColorTransform(tintColor, opacity),
      blendMode,
      this.createClipRectangle(variableFxClipRect),
      false,
    );
  }
  drawMaskedLayer(
    sourceBitmap,
    maskBitmap,
    sourceX,
    sourceY,
    maskX,
    maskY,
    blendMode,
    opacity,
    variableFxClipRect = null,
  ) {
    let targetBounds = this.getTargetBounds(
      sourceX,
      sourceY,
      sourceBitmap.width,
      sourceBitmap.height,
      variableFxClipRect,
    );
    let intSourceX = sourceX | 0;
    let intSourceY = sourceY | 0;
    let intMaskX = maskX | 0;
    let intMaskY = maskY | 0;
    let overlapBounds = {
      left: Math.max(targetBounds.left, intMaskX),
      top: Math.max(targetBounds.top, intMaskY),
      right: Math.min(targetBounds.right, intMaskX + maskBitmap.width),
      bottom: Math.min(targetBounds.bottom, intMaskY + maskBitmap.height),
    };
    let overlapWidth = overlapBounds.right - overlapBounds.left;
    let overlapHeight = overlapBounds.bottom - overlapBounds.top;
    if (overlapWidth <= 0 || overlapHeight <= 0) return;
    let bitmapData = new BitmapData(overlapWidth, overlapHeight, true, 0);
    let maskAlphaBitmap = new BitmapData(overlapWidth, overlapHeight, true, 0);
    let maskedBitmap = new BitmapData(overlapWidth, overlapHeight, true, 0);
    let flashRectangle = new FlashRectangle(0, 0, overlapWidth, overlapHeight);
    let flashPoint = new FlashPoint(0, 0);
    try {
      bitmapData.draw(
        sourceBitmap,
        new FlashMatrix(1, 0, 0, 1, intSourceX - overlapBounds.left, intSourceY - overlapBounds.top),
        null,
        BlendMode.NORMAL,
        flashRectangle,
        false,
      );
      maskAlphaBitmap.copyChannel(
        maskBitmap,
        new FlashRectangle(overlapBounds.left - intMaskX, overlapBounds.top - intMaskY, overlapWidth, overlapHeight),
        flashPoint,
        BitmapDataChannel.RED,
        BitmapDataChannel.ALPHA,
      );
      maskedBitmap.copyPixels(bitmapData, flashRectangle, flashPoint, maskAlphaBitmap, flashPoint);
      this.drawBitmap(maskedBitmap, overlapBounds.left, overlapBounds.top, blendMode, opacity);
    } finally {
      bitmapData.dispose();
      maskAlphaBitmap.dispose();
      maskedBitmap.dispose();
    }
  }
  drawThreeSlice(
    bitmapData,
    leftInset,
    rightInset,
    totalWidth,
    x,
    y,
    blendMode,
    opacity,
    variableFxClipRect = null,
    tintColor = null,
  ) {
    let leftWidth = Math.max(0, leftInset | 0);
    let rightWidth = Math.max(0, rightInset | 0);
    let targetWidth = Math.max(0, totalWidth | 0);
    let centerSourceWidth = Math.max(0, bitmapData.width - leftWidth - rightWidth);
    let centerTargetWidth = Math.max(0, targetWidth - leftWidth - rightWidth);
    let colorTransform =
      tintColor == null
        ? this.createAlphaColorTransform(opacity)
        : this.createTintColorTransform(tintColor >>> 0, opacity);
    this.drawSourceRegionWithTransform(
      bitmapData,
      0,
      0,
      Math.min(leftWidth, targetWidth),
      bitmapData.height,
      x,
      y,
      blendMode,
      variableFxClipRect,
      colorTransform,
    );
    if (centerSourceWidth > 0 && centerTargetWidth > 0) {
      this.drawScaledHorizontalRegion(
        bitmapData,
        leftWidth,
        centerSourceWidth,
        bitmapData.height,
        x + leftWidth,
        y,
        centerTargetWidth,
        blendMode,
        opacity,
        variableFxClipRect,
        colorTransform,
      );
    }
    let rightSliceWidth = Math.min(rightWidth, Math.max(0, targetWidth - leftWidth - centerTargetWidth));
    if (rightSliceWidth > 0) {
      this.drawSourceRegionWithTransform(
        bitmapData,
        bitmapData.width - rightSliceWidth,
        0,
        rightSliceWidth,
        bitmapData.height,
        x + targetWidth - rightSliceWidth,
        y,
        blendMode,
        variableFxClipRect,
        colorTransform,
      );
    }
  }
  drawRepeatedThreeSlice(
    bitmapData,
    leftInset,
    rightInset,
    totalWidth,
    x,
    y,
    blendMode,
    opacity,
    variableFxClipRect = null,
  ) {
    let leftWidth = Math.max(0, leftInset | 0);
    let rightWidth = Math.max(0, rightInset | 0);
    let targetWidth = Math.max(0, totalWidth | 0);
    let centerSourceWidth = Math.max(0, bitmapData.width - leftWidth - rightWidth);
    let centerTargetWidth = Math.max(0, targetWidth - leftWidth - rightWidth);
    this.drawSourceRegion(
      bitmapData,
      0,
      0,
      Math.min(leftWidth, targetWidth),
      bitmapData.height,
      x,
      y,
      blendMode,
      opacity,
      variableFxClipRect,
    );
    if (centerSourceWidth > 0 && centerTargetWidth > 0) {
      this.drawTiledChunk(
        bitmapData,
        new VariableFxClipRect(leftWidth, 0, centerSourceWidth, bitmapData.height),
        x + leftWidth,
        y,
        centerTargetWidth,
        bitmapData.height,
        blendMode,
        opacity,
        variableFxClipRect,
      );
    }
    let rightSliceWidth = Math.min(rightWidth, Math.max(0, targetWidth - leftWidth - centerTargetWidth));
    if (rightSliceWidth > 0) {
      this.drawSourceRegion(
        bitmapData,
        bitmapData.width - rightSliceWidth,
        0,
        rightSliceWidth,
        bitmapData.height,
        x + targetWidth - rightSliceWidth,
        y,
        blendMode,
        opacity,
        variableFxClipRect,
      );
    }
  }
  drawTiledChunk(bitmapData, sourceRect, x, y, width, height, blendMode, opacity, variableFxClipRect = null) {
    let sourceX = sourceRect.x | 0;
    let sourceY = sourceRect.y | 0;
    let sourceWidth = Math.max(0, sourceRect.width | 0);
    let sourceHeight = Math.max(0, sourceRect.height | 0);
    let targetX = x | 0;
    let targetY = y | 0;
    let targetBounds = this.getTargetBounds(
      targetX,
      targetY,
      Math.max(0, width | 0),
      Math.max(0, height | 0),
      variableFxClipRect,
    );
    if (
      sourceWidth <= 0 ||
      sourceHeight <= 0 ||
      targetBounds.left >= targetBounds.right ||
      targetBounds.top >= targetBounds.bottom
    )
      return;
    let startX = targetX + Math.floor((targetBounds.left - targetX) / sourceWidth) * sourceWidth;
    let startY = targetY + Math.floor((targetBounds.top - targetY) / sourceHeight) * sourceHeight;
    let clipRect = this.boundsToClipRect(targetBounds);
    for (let i = startY; i < targetBounds.bottom; i += sourceHeight)
      for (let j = startX; j < targetBounds.right; j += sourceWidth)
        this.drawSourceRegion(
          bitmapData,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          j,
          i,
          blendMode,
          opacity,
          clipRect,
        );
  }
  drawSourceRegion(
    bitmapData,
    sourceX,
    sourceY,
    width,
    height,
    x,
    y,
    blendMode,
    opacity,
    variableFxClipRect = null,
    colorTransform = null,
  ) {
    this.drawSourceRegionWithTransform(
      bitmapData,
      sourceX,
      sourceY,
      width,
      height,
      x,
      y,
      blendMode,
      variableFxClipRect,
      this.composeColorTransformWithOpacity(colorTransform, opacity),
    );
  }
  drawBitmap(bitmapData, x, y, blendMode, opacity, variableFxClipRect = null) {
    let clampedOpacity = VariableFxBitmapComposer.clampOpacity(opacity);
    let clipRectangle = this.createClipRectangle(variableFxClipRect);
    if (!(clampedOpacity <= 0 || (clipRectangle != null && (clipRectangle.width <= 0 || clipRectangle.height <= 0)))) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(1, 0, 0, 1, x | 0, y | 0),
        clampedOpacity >= 255 ? null : new ColorTransform(1, 1, 1, clampedOpacity / 255),
        blendMode,
        clipRectangle,
        false,
      );
    }
  }
  drawSourceRegionWithTransform(
    bitmapData,
    sourceX,
    sourceY,
    width,
    height,
    x,
    y,
    blendMode,
    variableFxClipRect,
    colorTransform,
  ) {
    let intSourceX = sourceX | 0;
    let intSourceY = sourceY | 0;
    let intX = x | 0;
    let intY = y | 0;
    let targetBounds = this.getTargetBounds(intX, intY, width, height, variableFxClipRect);
    let clipRectangle = this.createClipRectangle(this.boundsToClipRect(targetBounds));
    if (!(
      clipRectangle == null ||
      clipRectangle.width <= 0 ||
      clipRectangle.height <= 0 ||
      width <= 0 ||
      height <= 0
    )) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(1, 0, 0, 1, intX - intSourceX, intY - intSourceY),
        colorTransform,
        blendMode,
        clipRectangle,
        false,
      );
    }
  }
  drawScaledHorizontalRegion(
    bitmapData,
    sourceX,
    sourceWidth,
    sourceHeight,
    x,
    y,
    targetWidth,
    blendMode,
    opacity,
    variableFxClipRect,
    colorTransform,
  ) {
    let intSourceX = sourceX | 0;
    let intSourceWidth = sourceWidth | 0;
    let intSourceHeight = sourceHeight | 0;
    let intTargetWidth = targetWidth | 0;
    let intX = x | 0;
    let intY = y | 0;
    let scaleX = intSourceWidth <= 0 ? 1 : intTargetWidth / intSourceWidth;
    let targetBounds = this.getTargetBounds(intX, intY, intTargetWidth, intSourceHeight, variableFxClipRect);
    let clipRectangle = this.createClipRectangle(this.boundsToClipRect(targetBounds));
    if (!(
      clipRectangle == null ||
      clipRectangle.width <= 0 ||
      clipRectangle.height <= 0 ||
      intSourceWidth <= 0 ||
      intSourceHeight <= 0 ||
      intTargetWidth <= 0
    )) {
      this._bitmapData.draw(
        bitmapData,
        new FlashMatrix(scaleX, 0, 0, 1, intX - intSourceX * scaleX, intY),
        colorTransform,
        blendMode,
        clipRectangle,
        false,
      );
    }
  }
  createAlphaColorTransform(opacity) {
    let clampedOpacity = VariableFxBitmapComposer.clampOpacity(opacity);
    return clampedOpacity >= 255 ? null : new ColorTransform(1, 1, 1, clampedOpacity / 255);
  }
  composeColorTransformWithOpacity(colorTransform, opacity) {
    let clampedOpacity = VariableFxBitmapComposer.clampOpacity(opacity);
    if (colorTransform == null) return this.createAlphaColorTransform(clampedOpacity);
    let opacityScale = clampedOpacity / 255;
    return new ColorTransform(
      colorTransform.redMultiplier,
      colorTransform.greenMultiplier,
      colorTransform.blueMultiplier,
      colorTransform.alphaMultiplier * opacityScale,
      colorTransform.redOffset,
      colorTransform.greenOffset,
      colorTransform.blueOffset,
      colorTransform.alphaOffset * opacityScale,
    );
  }
  createClipRectangle(variableFxClipRect) {
    return variableFxClipRect == null
      ? null
      : new FlashRectangle(
          variableFxClipRect.x | 0,
          variableFxClipRect.y | 0,
          Math.max(0, variableFxClipRect.width | 0),
          Math.max(0, variableFxClipRect.height | 0),
        );
  }
  createTintColorTransform(tintColor, opacity) {
    let clampedOpacity = VariableFxBitmapComposer.clampOpacity(opacity);
    let alpha = (tintColor >>> 24) & 255;
    let red = (tintColor >>> 16) & 255;
    let green = (tintColor >>> 8) & 255;
    let blue = tintColor & 255;
    return new ColorTransform(red / 255, green / 255, blue / 255, (alpha * clampedOpacity) / 65025);
  }
  boundsToClipRect(bounds) {
    return new VariableFxClipRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
  }
  getTargetBounds(x, y, width, height, variableFxClipRect = null) {
    let intX = x | 0;
    let intY = y | 0;
    let left = Math.max(0, intX);
    let top = Math.max(0, intY);
    let right = Math.min(this._bitmapData.width, intX + Math.max(0, width | 0));
    let bottom = Math.min(this._bitmapData.height, intY + Math.max(0, height | 0));
    if (variableFxClipRect != null) {
      let clipX = variableFxClipRect.x | 0;
      let clipY = variableFxClipRect.y | 0;
      left = Math.max(left, clipX);
      top = Math.max(top, clipY);
      right = Math.min(right, clipX + Math.max(0, variableFxClipRect.width | 0));
      bottom = Math.min(bottom, clipY + Math.max(0, variableFxClipRect.height | 0));
    }
    return { left, top, right: Math.max(left, right), bottom: Math.max(top, bottom) };
  }
  static clampOpacity(opacity) {
    return opacity <= 0 ? 0 : opacity >= 255 ? 255 : opacity;
  }
};
