var CinematicCameraView = class CinematicCameraView {
  static {
    __name(this, "CinematicCameraView");
  }
  static _rc688b79d3d0b27 = 150;
  static _raf1fe7879270ca = 20;
  static _r2bd6dcd894d112 = 0.25;
  static _r0b181e818d9399 = CinematicCameraView._raf1fe7879270ca * CinematicCameraView._r2bd6dcd894d112 * 2;
  static _r603b85a5747ff2 = new FlashPoint();
  static _refd6db4e5b7b65 = new FlashColorMatrixFilter([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 255]);
  _disposed = false;
  _parent;
  _controller;
  _window;
  _rbec09ab2e7d418;
  _raebe424b253804;
  _effects;
  _re59073ce91bb5b = null;
  _rc88f7e6c3e2ffb = null;
  _r823ef028351614 = null;
  _rf51c7d869edd3f = null;
  _rf25a2cb0ec4890 = null;
  _ra4728e2aa4b9c5 = null;
  _r05bf54008c2673 = new FlashRectangle();
  _rf2adf96b97a40d;
  _blur = 0;
  _rdcb2fa343aceeb = null;
  _r451a0538e0af23 = null;
  _r03643049399c1b = null;
  _r74174f6d8ab4a2 = null;
  _blurFilter = new BlurFilter(0, 0, 2);
  _rb5c62bfa038851 = new FlashMatrix(
    1,
    0,
    0,
    1,
    CinematicCameraView._r0b181e818d9399 / CinematicCameraView._r2bd6dcd894d112,
    CinematicCameraView._r0b181e818d9399 / CinematicCameraView._r2bd6dcd894d112,
  );
  _rdb64179028de81 = new FlashMatrix(0.5, 0, 0, 0.5);
  _rc6635fa576d0e1 = new FlashRectangle();
  _r63c875ad1fa600 = null;
  _r09882bb77d391e = 1;
  _rddeb83cc5dc26a;
  _rf739639e0e28af = 0;
  _r62f9179c3f4de7 = -1;
  constructor(controller, parent, raebe424b253804, anchorWindow, assets, windowManager) {
    this._controller = controller;
    this._parent = parent;
    this._raebe424b253804 = raebe424b253804;
    let cinematicCameraXml = assets.getAssetByName("cinematic_camera_xml");
    this._window = windowManager.buildFromXML(cinematicCameraXml.content);
    this._effects = new FlashSprite();
    this._effects.mouseEnabled = false;
    this._effects.mouseChildren = false;
    this._rf2adf96b97a40d = new FlashSprite();
    this._rf2adf96b97a40d.mouseEnabled = false;
    this._rf2adf96b97a40d.mouseChildren = false;
    this._r60f87c052b5010.setDisplayObject(this._effects);
    this._r69693256311124.setDisplayObject(this._rf2adf96b97a40d);
    this._parent.addChild(this._window);
    this._window.visible = false;
    this.indicator.caption = "${wired.cinematic.indicator}";
    this._rddeb83cc5dc26a = assets.getAssetByName("cinematic_camera_indicator").content;
    this._r45f59f610de327.disposesBitmap = true;
    this._r45f59f610de327.bitmap = new BitmapData(this._r45f59f610de327.width, this._r45f59f610de327.height, true, 0);
    this._rbec09ab2e7d418 = this._window.getChildByName("cinematic_skip");
    let anchorParent = anchorWindow.parent;
    anchorParent.addChildAt(this._rbec09ab2e7d418, anchorParent.getChildIndex(anchorWindow) + 1);
    this._r5aab24f26f1b48.caption = "${wired.cinematic.skip}";
    this._rfc9cf1ae2fb9b6.disposesBitmap = false;
    this._rfc9cf1ae2fb9b6.bitmap = assets.getAssetByName("cinematic_camera_skip").content;
    this._rbec09ab2e7d418.addEventListener(WindowMouseEvent.CLICK, this._r09be9dfddcd9e9);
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
    this._rf2adf96b97a40d.graphics.clear();
    let blurStrength = 0;
    for (let effect of effects) {
      let intensity = effect.opacity * effect.strength;
      switch (effect.type) {
        case CinematicEffect._r8222b4fb2b1bee:
          this.vignette(13897744, intensity * 0.9);
          break;
        case CinematicEffect._r5037ab8b57ec61:
          this.fill(6858019, intensity * 0.15);
          this.vignette(3190820, intensity * (0.45 + 0.2 * Math.sin(effect.elapsed * 0.005)));
          break;
        case CinematicEffect.FLASH:
          this.fill(16777215, intensity * 0.7);
          break;
        case CinematicEffect._r94c38b025278c7:
          this.fill(14221278, intensity * 0.15);
          this.vignette(11730899, intensity * 0.7);
          break;
        case CinematicEffect._rd822018db52fe0:
          let pulse = 0.25 + 0.75 * Math.abs(Math.sin(effect.elapsed * 0.065));
          this.fill(13236735, intensity * pulse * 0.2);
          this.vignette(8317695, intensity * pulse);
          this._r48d0704030d081(effect.elapsed, intensity * pulse);
          break;
        case CinematicEffect._r81f2708c40da0c:
          let phase = (effect.elapsed * Math.PI * 2) / 1e3;
          let beat = Math.pow(Math.max(0, Math.sin(phase)), 8);
          beat += 0.65 * Math.pow(Math.max(0, Math.sin(phase - 1.2)), 14);
          this.vignette(10158100, intensity * Math.min(1, 0.18 + beat));
          break;
        case CinematicEffect._rda4de93581fcd8:
          blurStrength = intensity * CinematicCameraView._raf1fe7879270ca;
          break;
      }
    }
    this._r150398db4d68b6(blurStrength);
    this._r6640583633e77d(darkness);
    if (letterbox > 0) {
      let barHeight = Math.round(this.height * 0.12 * letterbox);
      this._rf2adf96b97a40d.graphics.beginFill(0);
      this._rf2adf96b97a40d.graphics.drawRect(0, 0, this.width, barHeight);
      this._rf2adf96b97a40d.graphics.drawRect(0, this.height - barHeight, this.width, barHeight);
      this._rf2adf96b97a40d.graphics.endFill();
    }
    this._rb641f2f34f4063(letterbox, deltaMs);
    this._window.visible = letterbox > 0 || effects.length > 0;
  }
  _r6640583633e77d(re59073ce91bb5b) {
    if (re59073ce91bb5b == null || re59073ce91bb5b.opacity === 0) {
      if (this._re59073ce91bb5b != null) {
        this._raebe424b253804.removeEventListener(FlashEvent._r33e248aabec696, this._r2e3d96dd857235);
        this._rc88f7e6c3e2ffb.visible = false;
        this._rf2daf8279afd48();
        this._re59073ce91bb5b = null;
      }
      return;
    }
    if (this._re59073ce91bb5b == null) {
      if (this._rc88f7e6c3e2ffb == null) {
        this._rc88f7e6c3e2ffb = new FlashSprite();
        this._rc88f7e6c3e2ffb.mouseEnabled = false;
        this._rc88f7e6c3e2ffb.mouseChildren = false;
        this._r823ef028351614 = new Shape();
        this._rf51c7d869edd3f = new Bitmap();
        this._rc88f7e6c3e2ffb.addChild(this._r823ef028351614);
        this._rc88f7e6c3e2ffb.addChild(this._rf51c7d869edd3f);
        let referenceSprite = this._rdcb2fa343aceeb != null ? this._rdcb2fa343aceeb : this._raebe424b253804;
        this._raebe424b253804.parent.addChildAt(
          this._rc88f7e6c3e2ffb,
          this._raebe424b253804.parent.getChildIndex(referenceSprite) + 1,
        );
      }
      this._raebe424b253804.addEventListener(FlashEvent._r33e248aabec696, this._r2e3d96dd857235);
    }
    this._re59073ce91bb5b = re59073ce91bb5b;
    if (this._raebe424b253804.stage != null) {
      this._raebe424b253804.stage.invalidate();
    }
  }
  _r2e3d96dd857235 = __name(() => {
    if (this._r05bf54008c2673.width !== this.width || this._r05bf54008c2673.height !== this.height) {
      this._r05bf54008c2673.width = this.width;
      this._r05bf54008c2673.height = this.height;
      this._rc88f7e6c3e2ffb.scrollRect = this._r05bf54008c2673;
    }
    let graphics = this._r823ef028351614.graphics;
    graphics.clear();
    let r006c886d4a2903 = this._controller._r006c886d4a2903;
    if (r006c886d4a2903 == null) graphics.beginFill(0);
    else {
      let radiusX = this._re59073ce91bb5b.radius * this._controller._r34acfea44ef7c5;
      let radiusY = radiusX * this._re59073ce91bb5b.verticalScale;
      let innerStart = Math.min(254, Math.round(this._re59073ce91bb5b.innerRatio));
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
        alphas.push(CinematicDarknessState._r3f6c8725fff95f(progress));
        ratios.push(Math.round(innerStart + (255 - innerStart) * progress));
      }
      let flashMatrix = new FlashMatrix();
      flashMatrix.createGradientBox(
        radiusX * 2,
        radiusY * 2,
        0,
        r006c886d4a2903.x - radiusX,
        r006c886d4a2903.y - radiusY,
      );
      graphics.beginGradientFill_("radial", colors, alphas, ratios, flashMatrix);
    }
    graphics.drawRect(0, 0, this.width, this.height);
    graphics.endFill();
    this._r823ef028351614.visible = true;
    this._rf51c7d869edd3f.visible = false;
    if (this._re59073ce91bb5b._r6f5e4627092fc3 && r006c886d4a2903 != null) {
      this._r5ac2e2b8f85cc3(r006c886d4a2903);
    } else {
      this._rf2daf8279afd48();
    }
    this._rc88f7e6c3e2ffb.alpha = this._re59073ce91bb5b.opacity;
    this._rc88f7e6c3e2ffb.visible = true;
  }, "_r2e3d96dd857235");
  _r5ac2e2b8f85cc3(center) {
    let width = Math.max(1, Math.ceil(this.width));
    let height = Math.max(1, Math.ceil(this.height));
    let applicationRenderer = getApplicationRenderer();
    if (this._rf25a2cb0ec4890 != null && this._rf25a2cb0ec4890.generation !== getRendererContextRestoreCount()) {
      this._rf2daf8279afd48();
    }
    if (applicationRenderer != null && applicationRenderer.name !== "canvas") {
      if (this._rf25a2cb0ec4890?.width !== width || this._rf25a2cb0ec4890.height !== height) {
        this._rf2daf8279afd48();
        this._rf25a2cb0ec4890 = new LightMaskRenderer(width, height);
        setDisplayObjectTexture(this._rf51c7d869edd3f, this._rf25a2cb0ec4890.output);
      }
      if (!this._controller._rd8402a042181f5(this._rf25a2cb0ec4890, center)) return;
      this._rf25a2cb0ec4890.render(this._r823ef028351614);
      this._r823ef028351614.visible = false;
      this._rf51c7d869edd3f.visible = true;
      return;
    }
    let maskBitmap = this._rf51c7d869edd3f.bitmapData;
    if (maskBitmap == null || maskBitmap.width !== width || maskBitmap.height !== height) {
      this._rf2daf8279afd48();
      maskBitmap = new BitmapData(width, height, true, 0);
      this._rf51c7d869edd3f.bitmapData = maskBitmap;
      this._ra4728e2aa4b9c5 = new BitmapData(width, height, false, 0);
    }
    maskBitmap.lock();
    this._ra4728e2aa4b9c5.lock();
    try {
      if (!this._controller._rd8402a042181f5(this._ra4728e2aa4b9c5, center)) return;
      maskBitmap.fillRect(maskBitmap.rect, 4294967295);
      maskBitmap.draw(this._r823ef028351614);
      maskBitmap.draw(this._ra4728e2aa4b9c5, void 0, null, BlendMode.LIGHTEN);
      maskBitmap.applyFilter(
        maskBitmap,
        maskBitmap.rect,
        CinematicCameraView._r603b85a5747ff2,
        CinematicCameraView._refd6db4e5b7b65,
      );
    } finally {
      this._ra4728e2aa4b9c5.unlock();
      maskBitmap.unlock();
    }
    this._r823ef028351614.visible = false;
    this._rf51c7d869edd3f.visible = true;
  }
  _rf2daf8279afd48() {
    if (this._rf25a2cb0ec4890 != null) {
      setDisplayObjectTexture(this._rf51c7d869edd3f, null);
      this._rf25a2cb0ec4890.dispose();
      this._rf25a2cb0ec4890 = null;
    }
    if (this._rf51c7d869edd3f.bitmapData != null) {
      this._rf51c7d869edd3f.bitmapData.dispose();
      this._rf51c7d869edd3f.bitmapData = null;
    }
    if (this._ra4728e2aa4b9c5 != null) {
      this._ra4728e2aa4b9c5.dispose();
      this._ra4728e2aa4b9c5 = null;
    }
  }
  _r150398db4d68b6(blur) {
    if (!(this._blur === 0 && blur === 0)) {
      if (blur === 0) {
        this._raebe424b253804.removeEventListener(FlashEvent._r33e248aabec696, this._rb9bce5f904916f);
        this._raebe424b253804.alpha = this._r09882bb77d391e;
        this._rdcb2fa343aceeb.visible = false;
        this._rd0c855b711c9a6();
      } else {
        if (this._blur === 0) {
          this._r09882bb77d391e = this._raebe424b253804.alpha;
          if (this._rdcb2fa343aceeb == null) {
            this._r451a0538e0af23 = new Bitmap();
            this._r451a0538e0af23._pixelSnapping = "never";
            this._r451a0538e0af23.smoothing = true;
            this._r451a0538e0af23.scaleX = this._r451a0538e0af23.scaleY = 1 / CinematicCameraView._r2bd6dcd894d112;
            this._r451a0538e0af23.x = this._r451a0538e0af23.y =
              -CinematicCameraView._r0b181e818d9399 / CinematicCameraView._r2bd6dcd894d112;
            this._rdcb2fa343aceeb = new FlashSprite();
            this._rdcb2fa343aceeb.mouseEnabled = false;
            this._rdcb2fa343aceeb.mouseChildren = false;
            this._rdcb2fa343aceeb.visible = false;
            this._rdcb2fa343aceeb.addChild(this._r451a0538e0af23);
            this._raebe424b253804.parent.addChildAt(
              this._rdcb2fa343aceeb,
              this._raebe424b253804.parent.getChildIndex(this._raebe424b253804) + 1,
            );
          }
          this._raebe424b253804.addEventListener(FlashEvent._r33e248aabec696, this._rb9bce5f904916f);
        }
        this._blurFilter.blurX = this._blurFilter.blurY = blur * CinematicCameraView._r2bd6dcd894d112;
        if (this._raebe424b253804.stage != null) {
          this._raebe424b253804.stage.invalidate();
        }
      }
      this._blur = blur;
    }
  }
  _rb9bce5f904916f = __name(() => {
    let blurWidth =
      Math.max(1, Math.ceil(this.width * CinematicCameraView._r2bd6dcd894d112)) +
      CinematicCameraView._r0b181e818d9399 * 2;
    let blurHeight =
      Math.max(1, Math.ceil(this.height * CinematicCameraView._r2bd6dcd894d112)) +
      CinematicCameraView._r0b181e818d9399 * 2;
    let blurBitmap = this._r451a0538e0af23.bitmapData;
    if (blurBitmap == null || blurBitmap.width !== blurWidth || blurBitmap.height !== blurHeight) {
      this._rd0c855b711c9a6();
      this._r03643049399c1b = new BitmapData(
        blurWidth / CinematicCameraView._r2bd6dcd894d112,
        blurHeight / CinematicCameraView._r2bd6dcd894d112,
        false,
        0,
      );
      this._r74174f6d8ab4a2 = new BitmapData(blurWidth * 2, blurHeight * 2, false, 0);
      blurBitmap = new BitmapData(blurWidth, blurHeight, false, 0);
      this._r451a0538e0af23.bitmapData = blurBitmap;
      this._r63c875ad1fa600 = blurBitmap.rect;
    }
    if (this._rc6635fa576d0e1.width !== this.width || this._rc6635fa576d0e1.height !== this.height) {
      this._rc6635fa576d0e1.width = this.width;
      this._rc6635fa576d0e1.height = this.height;
      this._rdcb2fa343aceeb.scrollRect = this._rc6635fa576d0e1;
    }
    let drawn;
    blurBitmap.lock();
    try {
      drawn = this._controller._re8f0257aaca573(this._r03643049399c1b, this._rb5c62bfa038851);
      if (drawn) {
        this._r74174f6d8ab4a2.draw(this._r03643049399c1b, this._rdb64179028de81, null, null, null, true);
        blurBitmap.draw(this._r74174f6d8ab4a2, this._rdb64179028de81, null, null, null, true);
        blurBitmap.applyFilter(
          blurBitmap,
          this._r63c875ad1fa600,
          CinematicCameraView._r603b85a5747ff2,
          this._blurFilter,
        );
      }
    } finally {
      blurBitmap.unlock();
    }
    this._rdcb2fa343aceeb.visible = drawn;
    let blurAlpha = drawn ? Math.min(1, this._blur * CinematicCameraView._r2bd6dcd894d112) : 0;
    this._rdcb2fa343aceeb.alpha = this._r09882bb77d391e * blurAlpha;
    this._raebe424b253804.alpha = blurAlpha === 1 ? 0 : this._r09882bb77d391e;
  }, "_rb9bce5f904916f");
  _rd0c855b711c9a6() {
    if (this._r451a0538e0af23.bitmapData != null) {
      this._r451a0538e0af23.bitmapData.dispose();
      this._r451a0538e0af23.bitmapData = null;
    }
    if (this._r03643049399c1b != null) {
      this._r03643049399c1b.dispose();
      this._r03643049399c1b = null;
    }
    if (this._r74174f6d8ab4a2 != null) {
      this._r74174f6d8ab4a2.dispose();
      this._r74174f6d8ab4a2 = null;
    }
    this._r63c875ad1fa600 = null;
  }
  _rb641f2f34f4063(letterbox, deltaMs) {
    let r45f59f610de327 = this._r45f59f610de327;
    this.indicator.visible = letterbox > 0;
    this.indicator.blend = letterbox;
    r45f59f610de327.visible = letterbox > 0;
    r45f59f610de327.blend = letterbox;
    r45f59f610de327.y = Math.max(1, Math.round((this.height * 0.12 * letterbox) / 2 - r45f59f610de327.height / 2));
    this.indicator.y = Math.max(1, Math.round((this.height * 0.12 * letterbox) / 2 - this.indicator.height / 2));
    this._rbec09ab2e7d418.visible = letterbox > 0 && this._controller._reca338e55535df;
    this._rbec09ab2e7d418.blend = letterbox;
    this._rbec09ab2e7d418.width = this._r5aab24f26f1b48.x + this._r5aab24f26f1b48.width + 6;
    this._rbec09ab2e7d418.x = Math.round((this.width - this._rbec09ab2e7d418.width) / 2);
    this._rbec09ab2e7d418.y = Math.max(
      0,
      Math.round((this.height * 0.12 * letterbox - this._rbec09ab2e7d418.height) / 2),
    );
    if (letterbox === 0) {
      this._rf739639e0e28af = 0;
      return;
    }
    let frameCount = Math.trunc(this._rddeb83cc5dc26a.width / r45f59f610de327.width);
    this._rf739639e0e28af = (this._rf739639e0e28af + deltaMs) % (frameCount * CinematicCameraView._rc688b79d3d0b27);
    let frameIndex = Math.trunc(this._rf739639e0e28af / CinematicCameraView._rc688b79d3d0b27);
    if (frameIndex !== this._r62f9179c3f4de7) {
      this._r62f9179c3f4de7 = frameIndex;
      r45f59f610de327.bitmap.copyPixels(
        this._rddeb83cc5dc26a,
        new FlashRectangle(frameIndex * r45f59f610de327.width, 0, r45f59f610de327.width, r45f59f610de327.height),
        new FlashPoint(),
      );
      r45f59f610de327.invalidate();
    }
  }
  fill(color, alpha) {
    this._effects.graphics.beginFill(color, Math.max(0, Math.min(1, alpha)));
    this._effects.graphics.drawRect(0, 0, this.width, this.height);
    this._effects.graphics.endFill();
  }
  _r09be9dfddcd9e9 = __name(() => {
    this._controller.skip();
  }, "_r09be9dfddcd9e9");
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
  _r48d0704030d081(elapsed, alpha) {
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
      this._r150398db4d68b6(0);
      this._r6640583633e77d(null);
      if (this._rc88f7e6c3e2ffb != null) {
        if (this._rc88f7e6c3e2ffb.parent != null) {
          this._rc88f7e6c3e2ffb.parent.removeChild(this._rc88f7e6c3e2ffb);
        }
        this._rc88f7e6c3e2ffb = null;
        this._r823ef028351614?.graphics.clear();
        this._r823ef028351614 = null;
        this._rf51c7d869edd3f = null;
      }
      if (this._rdcb2fa343aceeb != null) {
        if (this._rdcb2fa343aceeb.parent != null) {
          this._rdcb2fa343aceeb.parent.removeChild(this._rdcb2fa343aceeb);
        }
        this._rdcb2fa343aceeb = null;
        this._r451a0538e0af23 = null;
      }
      this._rbec09ab2e7d418.removeEventListener(WindowMouseEvent.CLICK, this._r09be9dfddcd9e9);
      this._effects.graphics.clear();
      this._rf2adf96b97a40d.graphics.clear();
      this._rbec09ab2e7d418.dispose();
      this._window.dispose();
      this._disposed = true;
      this._r63c875ad1fa600 = null;
    }
  }
  get _r5aab24f26f1b48() {
    return this._rbec09ab2e7d418.getChildByName("cinematic_skip_text");
  }
  get _rfc9cf1ae2fb9b6() {
    return this._rbec09ab2e7d418.getChildByName("cinematic_skip_icon");
  }
  get _r45f59f610de327() {
    return this._window.findChildByName("cinematic_indicator_icon");
  }
  get indicator() {
    return this._window.findChildByName("cinematic_indicator");
  }
  get _r60f87c052b5010() {
    return this._window.findChildByName("cinematic_effects");
  }
  get _r69693256311124() {
    return this._window.findChildByName("cinematic_bars");
  }
};
