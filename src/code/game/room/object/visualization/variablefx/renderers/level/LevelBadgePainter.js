var LevelBadgePainter = class LevelBadgePainter {
  static {
    __name(this, "LevelBadgePainter");
  }
  static MAX_SHARED_BADGE_PREBAKE_DIGITS = 5;
  static DIGIT_WIDTH = 8;
  static NUMBER_Y = 5;
  static SINGLE_DIGIT_NUMBER_X = 7;
  static MULTI_DIGIT_NUMBER_X = 6;
  static SINGLE_DIGIT_FRAME_WIDTH = 21;
  static MULTI_DIGIT_RIGHT_PADDING = 5;
  static THREE_SLICE_LEFT_WIDTH = 10;
  static THREE_SLICE_RIGHT_WIDTH = 10;
  _badgePrebakes = {};
  _normalizedLayers;
  _numbers;
  constructor(assets, bounds) {
    this._numbers = assets.numbers;
    this._normalizedLayers = {
      background: assets.background == null ? null : this.createNormalizedLayer(assets.background, bounds),
      darkening: this.createNormalizedLayer(assets.darkening, bounds),
      frame: this.createNormalizedLayer(assets.frame, bounds),
      lighting: this.createNormalizedLayer(assets.lighting, bounds),
    };
  }
  resolveFrameWidth(digitCount) {
    let safeDigitCount = Math.max(1, digitCount | 0);
    return safeDigitCount === 1
      ? LevelBadgePainter.SINGLE_DIGIT_FRAME_WIDTH
      : LevelBadgePainter.MULTI_DIGIT_NUMBER_X +
          safeDigitCount * LevelBadgePainter.DIGIT_WIDTH +
          LevelBadgePainter.MULTI_DIGIT_RIGHT_PADDING;
  }
  createBadgeRender(digitCount, frameArgb) {
    let badgeSourcePrebake = this.getBadgeSourcePrebake(digitCount);
    let prebake = badgeSourcePrebake.prebake;
    let transparentBitmap = this.createTransparentBitmap(
      prebake.backgroundAndFrame.width,
      prebake.backgroundAndFrame.height,
    );
    this.drawRecoloredBackgroundAndFrame(transparentBitmap, prebake, frameArgb);
    return {
      backgroundAndFrame: transparentBitmap,
      ownsSourcePrebake: !!badgeSourcePrebake.ownsPrebake,
      sourcePrebake: prebake,
    };
  }
  disposeBadgeRender(badgeRender) {
    if (badgeRender != null) {
      badgeRender.backgroundAndFrame?.dispose();
      if (badgeRender.ownsSourcePrebake === true) {
        this.disposeBadgeSourcePrebake(badgeRender.sourcePrebake);
      }
    }
  }
  drawBadge(variableFxBitmapComposer, badgeRender, levelText, x, y) {
    variableFxBitmapComposer.drawLayer(badgeRender.backgroundAndFrame, x, y, BlendMode.NORMAL, 255);
    this.drawDigits(variableFxBitmapComposer, levelText, x, y);
    variableFxBitmapComposer.drawLayer(badgeRender.sourcePrebake.darkening, x, y, BlendMode.MULTIPLY, 255);
    variableFxBitmapComposer.drawLayer(badgeRender.sourcePrebake.lighting, x, y, BlendMode.ADD, 255);
  }
  dispose() {
    for (let digitKey in this._badgePrebakes) this.disposeBadgeSourcePrebake(this._badgePrebakes[digitKey]);
    this._badgePrebakes = {};
    this._normalizedLayers.background?.dispose();
    this._normalizedLayers.darkening.dispose();
    this._normalizedLayers.frame.dispose();
    this._normalizedLayers.lighting.dispose();
  }
  getBadgeSourcePrebake(digitCount) {
    let safeDigitCount = Math.max(1, digitCount | 0);
    if (safeDigitCount > LevelBadgePainter.MAX_SHARED_BADGE_PREBAKE_DIGITS)
      return { ownsPrebake: true, prebake: this.createBadgeSourcePrebake(safeDigitCount) };
    let cacheKey = String(safeDigitCount);
    let prebake = this._badgePrebakes[cacheKey];
    if (prebake == null) {
      prebake = this.createBadgeSourcePrebake(safeDigitCount);
      this._badgePrebakes[cacheKey] = prebake;
    }
    return { ownsPrebake: false, prebake };
  }
  createBadgeSourcePrebake(digitCount) {
    let frameWidth = this.resolveFrameWidth(digitCount);
    let height = this._normalizedLayers.frame.height;
    let transparentBitmap = this.createTransparentBitmap(frameWidth, height);
    let transparentBitmap2 = this.createTransparentBitmap(frameWidth, height);
    let transparentBitmap3 = this.createTransparentBitmap(frameWidth, height);
    let lightingBitmap = this.createTransparentBitmap(frameWidth, height);
    this.drawBackgroundAndFramePrebake(transparentBitmap);
    this.drawFramePrebake(transparentBitmap2);
    this.drawOverlayPrebake(transparentBitmap3, this._normalizedLayers.darkening);
    this.drawOverlayPrebake(lightingBitmap, this._normalizedLayers.lighting);
    return {
      backgroundAndFrame: transparentBitmap,
      darkening: transparentBitmap3,
      frame: transparentBitmap2,
      lighting: lightingBitmap,
    };
  }
  drawBackgroundAndFramePrebake(bitmapData) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      if (this._normalizedLayers.background != null) {
        variableFxBitmapComposer.drawThreeSlice(
          this._normalizedLayers.background,
          LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
          LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
          bitmapData.width,
          0,
          0,
          BlendMode.NORMAL,
          255,
        );
      }
      variableFxBitmapComposer.drawThreeSlice(
        this._normalizedLayers.frame,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        bitmapData.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  drawFramePrebake(bitmapData) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        this._normalizedLayers.frame,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        bitmapData.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  drawOverlayPrebake(bitmapData, overlayLayer) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        overlayLayer,
        LevelBadgePainter.THREE_SLICE_LEFT_WIDTH,
        LevelBadgePainter.THREE_SLICE_RIGHT_WIDTH,
        bitmapData.width,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
  }
  drawRecoloredBackgroundAndFrame(bitmapData, prebake, frameArgb) {
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(prebake.backgroundAndFrame, 0, 0, BlendMode.NORMAL, 255);
      variableFxBitmapComposer.drawTintedLayer(prebake.frame, 0, 0, frameArgb, BlendMode.NORMAL, 255);
    } finally {
      bitmapData.unlock();
    }
  }
  drawDigits(variableFxBitmapComposer, levelText, x, y) {
    let firstDigitX =
      levelText.length === 1 ? LevelBadgePainter.SINGLE_DIGIT_NUMBER_X : LevelBadgePainter.MULTI_DIGIT_NUMBER_X;
    for (let i = 0; i < levelText.length; i++) {
      let digit = Number(levelText.charAt(i)) | 0;
      let digitX = x + firstDigitX + i * LevelBadgePainter.DIGIT_WIDTH;
      let digitY = y + LevelBadgePainter.NUMBER_Y;
      variableFxBitmapComposer.drawLayer(
        this._numbers,
        digitX - digit * LevelBadgePainter.DIGIT_WIDTH,
        digitY,
        BlendMode.NORMAL,
        255,
        new VariableFxClipRect(digitX, digitY, LevelBadgePainter.DIGIT_WIDTH, this._numbers.height),
      );
    }
  }
  createNormalizedLayer(bitmapData, bounds) {
    let transparentBitmap = this.createTransparentBitmap(bounds.width, bounds.height);
    transparentBitmap.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(transparentBitmap);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawLayer(bitmapData, -(bounds.x | 0), -(bounds.y | 0), BlendMode.NORMAL, 255);
    } finally {
      transparentBitmap.unlock();
    }
    return transparentBitmap;
  }
  createTransparentBitmap(width, height) {
    return new BitmapData(width | 0, height | 0, true, 0);
  }
  disposeBadgeSourcePrebake(prebake) {
    prebake.backgroundAndFrame.dispose();
    prebake.darkening.dispose();
    prebake.frame.dispose();
    prebake.lighting.dispose();
  }
};
