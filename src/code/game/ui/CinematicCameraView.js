var CinematicCameraView = class CinematicCameraView {
  static {
    __name(this, "CinematicCameraView");
  }
  static INDICATOR_FRAME_DURATION_MS = 150;
  static MAX_BLUR_RADIUS = 20;
  static BLUR_RENDER_SCALE = 0.25;
  static BLUR_EDGE_PADDING = CinematicCameraView.MAX_BLUR_RADIUS * CinematicCameraView.BLUR_RENDER_SCALE * 2;
  static EMPTY_FILTER_POINT = new FlashPoint();
  static INVERT_ALPHA_FILTER = new FlashColorMatrixFilter([
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 255,
  ]);
  _disposed = false;
  _parent;
  _controller;
  _window;
  _cinematicSkipButton;
  _cinematicRoomSprite;
  _effects;
  _darkness = null;
  _darknessContainer = null;
  _darknessShape = null;
  _lightMaskBitmap = null;
  _lightMaskRenderer = null;
  _lightMaskSourceBitmap = null;
  _darknessScrollRect = new FlashRectangle();
  _letterboxBars;
  _blur = 0;
  _blurContainer = null;
  _blurBitmapDisplay = null;
  _blurSourceBitmap = null;
  _blurIntermediateBitmap = null;
  _blurFilter = new BlurFilter(0, 0, 2);
  _blurCaptureMatrix = new FlashMatrix(
    1,
    0,
    0,
    1,
    CinematicCameraView.BLUR_EDGE_PADDING / CinematicCameraView.BLUR_RENDER_SCALE,
    CinematicCameraView.BLUR_EDGE_PADDING / CinematicCameraView.BLUR_RENDER_SCALE,
  );
  _blurHalfScaleMatrix = new FlashMatrix(0.5, 0, 0, 0.5);
  _blurScrollRect = new FlashRectangle();
  _blurBitmapRect = null;
  _roomSpriteOriginalAlpha = 1;
  _indicatorFrames;
  _indicatorElapsedMs = 0;
  _indicatorFrameIndex = -1;
  constructor(controller, parent, cinematicRoomSprite, anchorWindow, assets, windowManager) {
    this._controller = controller;
    this._parent = parent;
    this._cinematicRoomSprite = cinematicRoomSprite;
    let cinematicCameraXml = assets.getAssetByName("cinematic_camera_xml");
    this._window = windowManager.buildFromXML(cinematicCameraXml.content);
    this._effects = new FlashSprite();
    this._effects.mouseEnabled = false;
    this._effects.mouseChildren = false;
    this._letterboxBars = new FlashSprite();
    this._letterboxBars.mouseEnabled = false;
    this._letterboxBars.mouseChildren = false;
    this.effectsHolder.setDisplayObject(this._effects);
    this.barsHolder.setDisplayObject(this._letterboxBars);
    this._parent.addChild(this._window);
    this._window.visible = false;
    this.indicator.caption = "${wired.cinematic.indicator}";
    this._indicatorFrames = assets.getAssetByName("cinematic_camera_indicator").content;
    this.indicatorIcon.disposesBitmap = true;
    this.indicatorIcon.bitmap = new BitmapData(this.indicatorIcon.width, this.indicatorIcon.height, true, 0);
    this._cinematicSkipButton = this._window.getChildByName("cinematic_skip");
    let anchorParent = anchorWindow.parent;
    anchorParent.addChildAt(this._cinematicSkipButton, anchorParent.getChildIndex(anchorWindow) + 1);
    this.skipText.caption = "${wired.cinematic.skip}";
    this.skipIcon.disposesBitmap = false;
    this.skipIcon.bitmap = assets.getAssetByName("cinematic_camera_skip").content;
    this._cinematicSkipButton.addEventListener(WindowMouseEvent.CLICK, this.onSkipClick);
  }
  get visible() {
    return this._window.visible;
  }
  get width() {
    return this._parent.width;
  }
  get height() {
    return this._parent.height;
  }
  render(letterbox, effects, deltaMs, darkness) {
    this._window.width = this.width;
    this._window.height = this.height;
    this._effects.graphics.clear();
    this._letterboxBars.graphics.clear();
    let blurStrength = 0;
    for (let effect of effects) {
      let intensity = effect.opacity * effect.strength;
      switch (effect.type) {
        case CinematicEffect.RED_VIGNETTE:
          this.vignette(13897744, intensity * 0.9);
          break;
        case CinematicEffect.POISON:
          this.fill(6858019, intensity * 0.15);
          this.vignette(3190820, intensity * (0.45 + 0.2 * Math.sin(effect.elapsed * 0.005)));
          break;
        case CinematicEffect.FLASH:
          this.fill(16777215, intensity * 0.7);
          break;
        case CinematicEffect.MINT_GLOW:
          this.fill(14221278, intensity * 0.15);
          this.vignette(11730899, intensity * 0.7);
          break;
        case CinematicEffect.SHOCK:
          let pulse = 0.25 + 0.75 * Math.abs(Math.sin(effect.elapsed * 0.065));
          this.fill(13236735, intensity * pulse * 0.2);
          this.vignette(8317695, intensity * pulse);
          this.drawLightning(effect.elapsed, intensity * pulse);
          break;
        case CinematicEffect.LOW_HEALTH:
          let phase = (effect.elapsed * Math.PI * 2) / 1e3;
          let beat = Math.pow(Math.max(0, Math.sin(phase)), 8);
          beat += 0.65 * Math.pow(Math.max(0, Math.sin(phase - 1.2)), 14);
          this.vignette(10158100, intensity * Math.min(1, 0.18 + beat));
          break;
        case CinematicEffect.BLUR:
          blurStrength = intensity * CinematicCameraView.MAX_BLUR_RADIUS;
          break;
      }
    }
    this.updateBlur(blurStrength);
    this.updateDarkness(darkness);
    if (letterbox > 0) {
      let barHeight = Math.round(this.height * 0.12 * letterbox);
      this._letterboxBars.graphics.beginFill(0);
      this._letterboxBars.graphics.drawRect(0, 0, this.width, barHeight);
      this._letterboxBars.graphics.drawRect(0, this.height - barHeight, this.width, barHeight);
      this._letterboxBars.graphics.endFill();
    }
    this.updateLetterbox(letterbox, deltaMs);
    this._window.visible = letterbox > 0 || effects.length > 0;
  }
  updateDarkness(darkness) {
    if (darkness == null || darkness.opacity === 0) {
      if (this._darkness != null) {
        this._cinematicRoomSprite.removeEventListener(FlashEvent.RENDER, this.onDarknessEnterFrame);
        this._darknessContainer.visible = false;
        this.disposeLightMask();
        this._darkness = null;
      }
      return;
    }
    if (this._darkness == null) {
      if (this._darknessContainer == null) {
        this._darknessContainer = new FlashSprite();
        this._darknessContainer.mouseEnabled = false;
        this._darknessContainer.mouseChildren = false;
        this._darknessShape = new Shape();
        this._lightMaskBitmap = new Bitmap();
        this._darknessContainer.addChild(this._darknessShape);
        this._darknessContainer.addChild(this._lightMaskBitmap);
        let referenceSprite = this._blurContainer != null ? this._blurContainer : this._cinematicRoomSprite;
        this._cinematicRoomSprite.parent.addChildAt(
          this._darknessContainer,
          this._cinematicRoomSprite.parent.getChildIndex(referenceSprite) + 1,
        );
      }
      this._cinematicRoomSprite.addEventListener(FlashEvent.RENDER, this.onDarknessEnterFrame);
    }
    this._darkness = darkness;
    if (this._cinematicRoomSprite.stage != null) {
      this._cinematicRoomSprite.stage.invalidate();
    }
  }
  onDarknessEnterFrame = __name(() => {
    if (this._darknessScrollRect.width !== this.width || this._darknessScrollRect.height !== this.height) {
      this._darknessScrollRect.width = this.width;
      this._darknessScrollRect.height = this.height;
      this._darknessContainer.scrollRect = this._darknessScrollRect;
    }
    let graphics = this._darknessShape.graphics;
    graphics.clear();
    let darknessCenter = this._controller.darknessCenter;
    if (darknessCenter == null) graphics.beginFill(0);
    else {
      let radiusX = this._darkness.radius * this._controller.darknessRadiusScale;
      let radiusY = radiusX * this._darkness.verticalScale;
      let innerStart = Math.min(254, Math.round(this._darkness.innerRatio));
      let colors = [];
      let alphas = [];
      let ratios = [];
      if (innerStart > 0) {
        colors.push(0);
        alphas.push(0);
        ratios.push(0);
      }
      let steps = Math.min(13, 255 - innerStart);
      for (let i = 0; i <= steps; i++) {
        let progress = i / steps;
        colors.push(0);
        alphas.push(CinematicDarknessState.smootherStep(progress));
        ratios.push(Math.round(innerStart + (255 - innerStart) * progress));
      }
      let flashMatrix = new FlashMatrix();
      flashMatrix.createGradientBox(
        radiusX * 2,
        radiusY * 2,
        0,
        darknessCenter.x - radiusX,
        darknessCenter.y - radiusY,
      );
      graphics.beginGradientFill_("radial", colors, alphas, ratios, flashMatrix);
    }
    graphics.drawRect(0, 0, this.width, this.height);
    graphics.endFill();
    this._darknessShape.visible = true;
    this._lightMaskBitmap.visible = false;
    if (this._darkness.followsTarget && darknessCenter != null) {
      this.renderDarknessLightMask(darknessCenter);
    } else {
      this.disposeLightMask();
    }
    this._darknessContainer.alpha = this._darkness.opacity;
    this._darknessContainer.visible = true;
  }, "onDarknessEnterFrame");
  renderDarknessLightMask(center) {
    let width = Math.max(1, Math.ceil(this.width));
    let height = Math.max(1, Math.ceil(this.height));
    let applicationRenderer = getApplicationRenderer();
    if (this._lightMaskRenderer != null && this._lightMaskRenderer.generation !== getRendererContextRestoreCount()) {
      this.disposeLightMask();
    }
    if (applicationRenderer != null && applicationRenderer.name !== "canvas") {
      if (this._lightMaskRenderer?.width !== width || this._lightMaskRenderer.height !== height) {
        this.disposeLightMask();
        this._lightMaskRenderer = new LightMaskRenderer(width, height);
        setDisplayObjectTexture(this._lightMaskBitmap, this._lightMaskRenderer.output);
      }
      if (!this._controller.snapshotLitObjects(this._lightMaskRenderer, center)) return;
      this._lightMaskRenderer.render(this._darknessShape);
      this._darknessShape.visible = false;
      this._lightMaskBitmap.visible = true;
      return;
    }
    let maskBitmap = this._lightMaskBitmap.bitmapData;
    if (maskBitmap == null || maskBitmap.width !== width || maskBitmap.height !== height) {
      this.disposeLightMask();
      maskBitmap = new BitmapData(width, height, true, 0);
      this._lightMaskBitmap.bitmapData = maskBitmap;
      this._lightMaskSourceBitmap = new BitmapData(width, height, false, 0);
    }
    maskBitmap.lock();
    this._lightMaskSourceBitmap.lock();
    try {
      if (!this._controller.snapshotLitObjects(this._lightMaskSourceBitmap, center)) return;
      maskBitmap.fillRect(maskBitmap.rect, 4294967295);
      maskBitmap.draw(this._darknessShape);
      maskBitmap.draw(this._lightMaskSourceBitmap, void 0, null, BlendMode.LIGHTEN);
      maskBitmap.applyFilter(
        maskBitmap,
        maskBitmap.rect,
        CinematicCameraView.EMPTY_FILTER_POINT,
        CinematicCameraView.INVERT_ALPHA_FILTER,
      );
    } finally {
      this._lightMaskSourceBitmap.unlock();
      maskBitmap.unlock();
    }
    this._darknessShape.visible = false;
    this._lightMaskBitmap.visible = true;
  }
  disposeLightMask() {
    if (this._lightMaskRenderer != null) {
      setDisplayObjectTexture(this._lightMaskBitmap, null);
      this._lightMaskRenderer.dispose();
      this._lightMaskRenderer = null;
    }
    if (this._lightMaskBitmap.bitmapData != null) {
      this._lightMaskBitmap.bitmapData.dispose();
      this._lightMaskBitmap.bitmapData = null;
    }
    if (this._lightMaskSourceBitmap != null) {
      this._lightMaskSourceBitmap.dispose();
      this._lightMaskSourceBitmap = null;
    }
  }
  updateBlur(blur) {
    if (!(this._blur === 0 && blur === 0)) {
      if (blur === 0) {
        this._cinematicRoomSprite.removeEventListener(FlashEvent.RENDER, this.onBlurEnterFrame);
        this._cinematicRoomSprite.alpha = this._roomSpriteOriginalAlpha;
        this._blurContainer.visible = false;
        this.disposeBlurBitmaps();
      } else {
        if (this._blur === 0) {
          this._roomSpriteOriginalAlpha = this._cinematicRoomSprite.alpha;
          if (this._blurContainer == null) {
            this._blurBitmapDisplay = new Bitmap();
            this._blurBitmapDisplay._pixelSnapping = "never";
            this._blurBitmapDisplay.smoothing = true;
            this._blurBitmapDisplay.scaleX = this._blurBitmapDisplay.scaleY = 1 / CinematicCameraView.BLUR_RENDER_SCALE;
            this._blurBitmapDisplay.x = this._blurBitmapDisplay.y =
              -CinematicCameraView.BLUR_EDGE_PADDING / CinematicCameraView.BLUR_RENDER_SCALE;
            this._blurContainer = new FlashSprite();
            this._blurContainer.mouseEnabled = false;
            this._blurContainer.mouseChildren = false;
            this._blurContainer.visible = false;
            this._blurContainer.addChild(this._blurBitmapDisplay);
            this._cinematicRoomSprite.parent.addChildAt(
              this._blurContainer,
              this._cinematicRoomSprite.parent.getChildIndex(this._cinematicRoomSprite) + 1,
            );
          }
          this._cinematicRoomSprite.addEventListener(FlashEvent.RENDER, this.onBlurEnterFrame);
        }
        this._blurFilter.blurX = this._blurFilter.blurY = blur * CinematicCameraView.BLUR_RENDER_SCALE;
        if (this._cinematicRoomSprite.stage != null) {
          this._cinematicRoomSprite.stage.invalidate();
        }
      }
      this._blur = blur;
    }
  }
  onBlurEnterFrame = __name(() => {
    let blurWidth =
      Math.max(1, Math.ceil(this.width * CinematicCameraView.BLUR_RENDER_SCALE)) +
      CinematicCameraView.BLUR_EDGE_PADDING * 2;
    let blurHeight =
      Math.max(1, Math.ceil(this.height * CinematicCameraView.BLUR_RENDER_SCALE)) +
      CinematicCameraView.BLUR_EDGE_PADDING * 2;
    let blurBitmap = this._blurBitmapDisplay.bitmapData;
    if (blurBitmap == null || blurBitmap.width !== blurWidth || blurBitmap.height !== blurHeight) {
      this.disposeBlurBitmaps();
      this._blurSourceBitmap = new BitmapData(
        blurWidth / CinematicCameraView.BLUR_RENDER_SCALE,
        blurHeight / CinematicCameraView.BLUR_RENDER_SCALE,
        false,
        0,
      );
      this._blurIntermediateBitmap = new BitmapData(blurWidth * 2, blurHeight * 2, false, 0);
      blurBitmap = new BitmapData(blurWidth, blurHeight, false, 0);
      this._blurBitmapDisplay.bitmapData = blurBitmap;
      this._blurBitmapRect = blurBitmap.rect;
    }
    if (this._blurScrollRect.width !== this.width || this._blurScrollRect.height !== this.height) {
      this._blurScrollRect.width = this.width;
      this._blurScrollRect.height = this.height;
      this._blurContainer.scrollRect = this._blurScrollRect;
    }
    let drawn;
    blurBitmap.lock();
    try {
      drawn = this._controller.captureRoomCanvas(this._blurSourceBitmap, this._blurCaptureMatrix);
      if (drawn) {
        this._blurIntermediateBitmap.draw(this._blurSourceBitmap, this._blurHalfScaleMatrix, null, null, null, true);
        blurBitmap.draw(this._blurIntermediateBitmap, this._blurHalfScaleMatrix, null, null, null, true);
        blurBitmap.applyFilter(
          blurBitmap,
          this._blurBitmapRect,
          CinematicCameraView.EMPTY_FILTER_POINT,
          this._blurFilter,
        );
      }
    } finally {
      blurBitmap.unlock();
    }
    this._blurContainer.visible = drawn;
    let blurAlpha = drawn ? Math.min(1, this._blur * CinematicCameraView.BLUR_RENDER_SCALE) : 0;
    this._blurContainer.alpha = this._roomSpriteOriginalAlpha * blurAlpha;
    this._cinematicRoomSprite.alpha = blurAlpha === 1 ? 0 : this._roomSpriteOriginalAlpha;
  }, "onBlurEnterFrame");
  disposeBlurBitmaps() {
    if (this._blurBitmapDisplay.bitmapData != null) {
      this._blurBitmapDisplay.bitmapData.dispose();
      this._blurBitmapDisplay.bitmapData = null;
    }
    if (this._blurSourceBitmap != null) {
      this._blurSourceBitmap.dispose();
      this._blurSourceBitmap = null;
    }
    if (this._blurIntermediateBitmap != null) {
      this._blurIntermediateBitmap.dispose();
      this._blurIntermediateBitmap = null;
    }
    this._blurBitmapRect = null;
  }
  setSkipButtonVisible(visible) {
    this._cinematicSkipButton.visible = visible;
    if (visible) {
      this._cinematicSkipButton.blend = 1;
      this._cinematicSkipButton.width = this.skipText.x + this.skipText.width + 6;
      this._cinematicSkipButton.x = 14;
      this._cinematicSkipButton.y = 8;
    }
  }
  updateLetterbox(letterbox, deltaMs) {
    let indicatorIcon = this.indicatorIcon;
    this.indicator.visible = letterbox > 0;
    this.indicator.blend = letterbox;
    indicatorIcon.visible = letterbox > 0;
    indicatorIcon.blend = letterbox;
    indicatorIcon.y = Math.max(1, Math.round((this.height * 0.12 * letterbox) / 2 - indicatorIcon.height / 2));
    this.indicator.y = Math.max(1, Math.round((this.height * 0.12 * letterbox) / 2 - this.indicator.height / 2));
    this._cinematicSkipButton.visible = letterbox > 0 && this._controller.canSkip;
    this._cinematicSkipButton.blend = letterbox;
    this._cinematicSkipButton.width = this.skipText.x + this.skipText.width + 6;
    this._cinematicSkipButton.x = Math.round((this.width - this._cinematicSkipButton.width) / 2);
    this._cinematicSkipButton.y = Math.max(
      0,
      Math.round((this.height * 0.12 * letterbox - this._cinematicSkipButton.height) / 2),
    );
    if (letterbox === 0) {
      this._indicatorElapsedMs = 0;
      return;
    }
    let frameCount = Math.trunc(this._indicatorFrames.width / indicatorIcon.width);
    this._indicatorElapsedMs =
      (this._indicatorElapsedMs + deltaMs) % (frameCount * CinematicCameraView.INDICATOR_FRAME_DURATION_MS);
    let frameIndex = Math.trunc(this._indicatorElapsedMs / CinematicCameraView.INDICATOR_FRAME_DURATION_MS);
    if (frameIndex !== this._indicatorFrameIndex) {
      this._indicatorFrameIndex = frameIndex;
      indicatorIcon.bitmap.copyPixels(
        this._indicatorFrames,
        new FlashRectangle(frameIndex * indicatorIcon.width, 0, indicatorIcon.width, indicatorIcon.height),
        new FlashPoint(),
      );
      indicatorIcon.invalidate();
    }
  }
  fill(color, alpha) {
    this._effects.graphics.beginFill(color, Math.max(0, Math.min(1, alpha)));
    this._effects.graphics.drawRect(0, 0, this.width, this.height);
    this._effects.graphics.endFill();
  }
  onSkipClick = __name(() => {
    this._controller.skip();
  }, "onSkipClick");
  vignette(color, alpha) {
    let edgeSize = Math.min(this.width, this.height) * 0.24;
    this.gradient(color, alpha, 0, 0, this.width, edgeSize, Math.PI / 2);
    this.gradient(color, alpha, 0, this.height - edgeSize, this.width, edgeSize, -Math.PI / 2);
    this.gradient(color, alpha, 0, 0, edgeSize, this.height, 0);
    this.gradient(color, alpha, this.width - edgeSize, 0, edgeSize, this.height, Math.PI);
  }
  gradient(color, alpha, x, y, width, height, rotation) {
    let flashMatrix = new FlashMatrix();
    flashMatrix.createGradientBox(width, height, rotation, x, y);
    this._effects.graphics.beginGradientFill_(
      "linear",
      [color, color],
      [Math.max(0, Math.min(1, alpha)), 0],
      [0, 255],
      flashMatrix,
    );
    this._effects.graphics.drawRect(x, y, width, height);
    this._effects.graphics.endFill();
  }
  drawLightning(elapsed, alpha) {
    let graphics = this._effects.graphics;
    graphics.lineStyle(2, 12975103, alpha * 0.8);
    for (let i = 0; i < 2; i++) {
      let lineX = i === 0 ? 12 : this.width - 12;
      graphics.moveTo(lineX, 0);
      for (let j = 24; j < this.height; j += 24) graphics.lineTo(lineX + Math.sin(j * 2.13 + elapsed * 0.04) * 10, j);
    }
    graphics.lineStyle();
  }
  dispose() {
    if (!this._disposed) {
      this.updateBlur(0);
      this.updateDarkness(null);
      if (this._darknessContainer != null) {
        if (this._darknessContainer.parent != null) {
          this._darknessContainer.parent.removeChild(this._darknessContainer);
        }
        this._darknessContainer = null;
        this._darknessShape?.graphics.clear();
        this._darknessShape = null;
        this._lightMaskBitmap = null;
      }
      if (this._blurContainer != null) {
        if (this._blurContainer.parent != null) {
          this._blurContainer.parent.removeChild(this._blurContainer);
        }
        this._blurContainer = null;
        this._blurBitmapDisplay = null;
      }
      this._cinematicSkipButton.removeEventListener(WindowMouseEvent.CLICK, this.onSkipClick);
      this._effects.graphics.clear();
      this._letterboxBars.graphics.clear();
      this._cinematicSkipButton.dispose();
      this._window.dispose();
      this._disposed = true;
      this._blurBitmapRect = null;
    }
  }
  get skipText() {
    return this._cinematicSkipButton.getChildByName("cinematic_skip_text");
  }
  get skipIcon() {
    return this._cinematicSkipButton.getChildByName("cinematic_skip_icon");
  }
  get indicatorIcon() {
    return this._window.findChildByName("cinematic_indicator_icon");
  }
  get indicator() {
    return this._window.findChildByName("cinematic_indicator");
  }
  get effectsHolder() {
    return this._window.findChildByName("cinematic_effects");
  }
  get barsHolder() {
    return this._window.findChildByName("cinematic_bars");
  }
};
