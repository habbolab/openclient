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
  constructor(controller, parent, raebe424b253804, a, s, o) {
    this._controller = controller;
    this._parent = parent;
    this._raebe424b253804 = raebe424b253804;
    let assetByName = s.getAssetByName("cinematic_camera_xml");
    this._window = o.buildFromXML(assetByName.content);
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
    this._rddeb83cc5dc26a = s.getAssetByName("cinematic_camera_indicator").content;
    this._r45f59f610de327.disposesBitmap = true;
    this._r45f59f610de327.bitmap = new BitmapData(this._r45f59f610de327.width, this._r45f59f610de327.height, true, 0);
    this._rbec09ab2e7d418 = this._window.getChildByName("cinematic_skip");
    let parent2 = a.parent;
    parent2.addChildAt(this._rbec09ab2e7d418, parent2.getChildIndex(a) + 1);
    this._r5aab24f26f1b48.caption = "${wired.cinematic.skip}";
    this._rfc9cf1ae2fb9b6.disposesBitmap = false;
    this._rfc9cf1ae2fb9b6.bitmap = s.getAssetByName("cinematic_camera_skip").content;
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
  render(e, t, r, a) {
    this._window.width = this.width;
    this._window.height = this.height;
    this._effects.graphics.clear();
    this._rf2adf96b97a40d.graphics.clear();
    let s = 0;
    for (let o of t) {
      let d = o.opacity * o.strength;
      switch (o.type) {
        case CinematicEffect._r8222b4fb2b1bee:
          this.vignette(13897744, d * 0.9);
          break;
        case CinematicEffect._r5037ab8b57ec61:
          this.fill(6858019, d * 0.15);
          this.vignette(3190820, d * (0.45 + 0.2 * Math.sin(o.elapsed * 0.005)));
          break;
        case CinematicEffect.FLASH:
          this.fill(16777215, d * 0.7);
          break;
        case CinematicEffect._r94c38b025278c7:
          this.fill(14221278, d * 0.15);
          this.vignette(11730899, d * 0.7);
          break;
        case CinematicEffect._rd822018db52fe0:
          let c = 0.25 + 0.75 * Math.abs(Math.sin(o.elapsed * 0.065));
          this.fill(13236735, d * c * 0.2);
          this.vignette(8317695, d * c);
          this._r48d0704030d081(o.elapsed, d * c);
          break;
        case CinematicEffect._r81f2708c40da0c:
          let f = (o.elapsed * Math.PI * 2) / 1e3;
          let l = Math.pow(Math.max(0, Math.sin(f)), 8);
          l += 0.65 * Math.pow(Math.max(0, Math.sin(f - 1.2)), 14);
          this.vignette(10158100, d * Math.min(1, 0.18 + l));
          break;
        case CinematicEffect._rda4de93581fcd8:
          s = d * CinematicCameraView._raf1fe7879270ca;
          break;
      }
    }
    this._r150398db4d68b6(s);
    this._r6640583633e77d(a);
    if (e > 0) {
      let o = Math.round(this.height * 0.12 * e);
      this._rf2adf96b97a40d.graphics.beginFill(0);
      this._rf2adf96b97a40d.graphics.drawRect(0, 0, this.width, o);
      this._rf2adf96b97a40d.graphics.drawRect(0, this.height - o, this.width, o);
      this._rf2adf96b97a40d.graphics.endFill();
    }
    this._rb641f2f34f4063(e, r);
    this._window.visible = e > 0 || t.length > 0;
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
        let t = this._rdcb2fa343aceeb != null ? this._rdcb2fa343aceeb : this._raebe424b253804;
        this._raebe424b253804.parent.addChildAt(
          this._rc88f7e6c3e2ffb,
          this._raebe424b253804.parent.getChildIndex(t) + 1,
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
      let r = this._re59073ce91bb5b.radius * this._controller._r34acfea44ef7c5;
      let a = r * this._re59073ce91bb5b.verticalScale;
      let s = Math.min(254, Math.round(this._re59073ce91bb5b.innerRatio));
      let o = [];
      let d = [];
      let c = [];
      if (s > 0) {
        o.push(0);
        d.push(0);
        c.push(0);
      }
      let f = Math.min(13, 255 - s);
      for (let i = 0; i <= f; i++) {
        let _ = i / f;
        o.push(0);
        d.push(CinematicDarknessState._r3f6c8725fff95f(_));
        c.push(Math.round(s + (255 - s) * _));
      }
      let flashMatrix = new FlashMatrix();
      flashMatrix.createGradientBox(r * 2, a * 2, 0, r006c886d4a2903.x - r, r006c886d4a2903.y - a);
      graphics.beginGradientFill_("radial", o, d, c, flashMatrix);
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
  _r5ac2e2b8f85cc3(e) {
    let t = Math.max(1, Math.ceil(this.width));
    let r = Math.max(1, Math.ceil(this.height));
    let applicationRenderer = getApplicationRenderer();
    if (this._rf25a2cb0ec4890 != null && this._rf25a2cb0ec4890.generation !== getRendererContextRestoreCount()) {
      this._rf2daf8279afd48();
    }
    if (applicationRenderer != null && applicationRenderer.name !== "canvas") {
      if (this._rf25a2cb0ec4890?.width !== t || this._rf25a2cb0ec4890.height !== r) {
        this._rf2daf8279afd48();
        this._rf25a2cb0ec4890 = new LightMaskRenderer(t, r);
        setDisplayObjectTexture(this._rf51c7d869edd3f, this._rf25a2cb0ec4890.output);
      }
      if (!this._controller._rd8402a042181f5(this._rf25a2cb0ec4890, e)) return;
      this._rf25a2cb0ec4890.render(this._r823ef028351614);
      this._r823ef028351614.visible = false;
      this._rf51c7d869edd3f.visible = true;
      return;
    }
    let s = this._rf51c7d869edd3f.bitmapData;
    if (s == null || s.width !== t || s.height !== r) {
      this._rf2daf8279afd48();
      s = new BitmapData(t, r, true, 0);
      this._rf51c7d869edd3f.bitmapData = s;
      this._ra4728e2aa4b9c5 = new BitmapData(t, r, false, 0);
    }
    s.lock();
    this._ra4728e2aa4b9c5.lock();
    try {
      if (!this._controller._rd8402a042181f5(this._ra4728e2aa4b9c5, e)) return;
      s.fillRect(s.rect, 4294967295);
      s.draw(this._r823ef028351614);
      s.draw(this._ra4728e2aa4b9c5, void 0, null, BlendMode.LIGHTEN);
      s.applyFilter(s, s.rect, CinematicCameraView._r603b85a5747ff2, CinematicCameraView._refd6db4e5b7b65);
    } finally {
      this._ra4728e2aa4b9c5.unlock();
      s.unlock();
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
    let e =
      Math.max(1, Math.ceil(this.width * CinematicCameraView._r2bd6dcd894d112)) +
      CinematicCameraView._r0b181e818d9399 * 2;
    let t =
      Math.max(1, Math.ceil(this.height * CinematicCameraView._r2bd6dcd894d112)) +
      CinematicCameraView._r0b181e818d9399 * 2;
    let r = this._r451a0538e0af23.bitmapData;
    if (r == null || r.width !== e || r.height !== t) {
      this._rd0c855b711c9a6();
      this._r03643049399c1b = new BitmapData(
        e / CinematicCameraView._r2bd6dcd894d112,
        t / CinematicCameraView._r2bd6dcd894d112,
        false,
        0,
      );
      this._r74174f6d8ab4a2 = new BitmapData(e * 2, t * 2, false, 0);
      r = new BitmapData(e, t, false, 0);
      this._r451a0538e0af23.bitmapData = r;
      this._r63c875ad1fa600 = r.rect;
    }
    if (this._rc6635fa576d0e1.width !== this.width || this._rc6635fa576d0e1.height !== this.height) {
      this._rc6635fa576d0e1.width = this.width;
      this._rc6635fa576d0e1.height = this.height;
      this._rdcb2fa343aceeb.scrollRect = this._rc6635fa576d0e1;
    }
    let a;
    r.lock();
    try {
      a = this._controller._re8f0257aaca573(this._r03643049399c1b, this._rb5c62bfa038851);
      if (a) {
        this._r74174f6d8ab4a2.draw(this._r03643049399c1b, this._rdb64179028de81, null, null, null, true);
        r.draw(this._r74174f6d8ab4a2, this._rdb64179028de81, null, null, null, true);
        r.applyFilter(r, this._r63c875ad1fa600, CinematicCameraView._r603b85a5747ff2, this._blurFilter);
      }
    } finally {
      r.unlock();
    }
    this._rdcb2fa343aceeb.visible = a;
    let s = a ? Math.min(1, this._blur * CinematicCameraView._r2bd6dcd894d112) : 0;
    this._rdcb2fa343aceeb.alpha = this._r09882bb77d391e * s;
    this._raebe424b253804.alpha = s === 1 ? 0 : this._r09882bb77d391e;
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
  _rb641f2f34f4063(e, t) {
    let r45f59f610de327 = this._r45f59f610de327;
    this.indicator.visible = e > 0;
    this.indicator.blend = e;
    r45f59f610de327.visible = e > 0;
    r45f59f610de327.blend = e;
    r45f59f610de327.y = Math.max(1, Math.round((this.height * 0.12 * e) / 2 - r45f59f610de327.height / 2));
    this.indicator.y = Math.max(1, Math.round((this.height * 0.12 * e) / 2 - this.indicator.height / 2));
    this._rbec09ab2e7d418.visible = e > 0 && this._controller._reca338e55535df;
    this._rbec09ab2e7d418.blend = e;
    this._rbec09ab2e7d418.width = this._r5aab24f26f1b48.x + this._r5aab24f26f1b48.width + 6;
    this._rbec09ab2e7d418.x = Math.round((this.width - this._rbec09ab2e7d418.width) / 2);
    this._rbec09ab2e7d418.y = Math.max(0, Math.round((this.height * 0.12 * e - this._rbec09ab2e7d418.height) / 2));
    if (e === 0) {
      this._rf739639e0e28af = 0;
      return;
    }
    let a = Math.trunc(this._rddeb83cc5dc26a.width / r45f59f610de327.width);
    this._rf739639e0e28af = (this._rf739639e0e28af + t) % (a * CinematicCameraView._rc688b79d3d0b27);
    let s = Math.trunc(this._rf739639e0e28af / CinematicCameraView._rc688b79d3d0b27);
    if (s !== this._r62f9179c3f4de7) {
      this._r62f9179c3f4de7 = s;
      r45f59f610de327.bitmap.copyPixels(
        this._rddeb83cc5dc26a,
        new FlashRectangle(s * r45f59f610de327.width, 0, r45f59f610de327.width, r45f59f610de327.height),
        new FlashPoint(),
      );
      r45f59f610de327.invalidate();
    }
  }
  fill(e, t) {
    this._effects.graphics.beginFill(e, Math.max(0, Math.min(1, t)));
    this._effects.graphics.drawRect(0, 0, this.width, this.height);
    this._effects.graphics.endFill();
  }
  _r09be9dfddcd9e9 = __name(() => {
    this._controller.skip();
  }, "_r09be9dfddcd9e9");
  vignette(e, t) {
    let r = Math.min(this.width, this.height) * 0.24;
    this.gradient(e, t, 0, 0, this.width, r, Math.PI / 2);
    this.gradient(e, t, 0, this.height - r, this.width, r, -Math.PI / 2);
    this.gradient(e, t, 0, 0, r, this.height, 0);
    this.gradient(e, t, this.width - r, 0, r, this.height, Math.PI);
  }
  gradient(e, t, r, a, s, o, d) {
    let flashMatrix = new FlashMatrix();
    flashMatrix.createGradientBox(s, o, d, r, a);
    this._effects.graphics.beginGradientFill_(
      "linear",
      [e, e],
      [Math.max(0, Math.min(1, t)), 0],
      [0, 255],
      flashMatrix,
    );
    this._effects.graphics.drawRect(r, a, s, o);
    this._effects.graphics.endFill();
  }
  _r48d0704030d081(e, t) {
    let graphics = this._effects.graphics;
    graphics.lineStyle(2, 12975103, t * 0.8);
    for (let i = 0; i < 2; i++) {
      let s = i === 0 ? 12 : this.width - 12;
      graphics.moveTo(s, 0);
      for (let j = 24; j < this.height; j += 24) graphics.lineTo(s + Math.sin(j * 2.13 + e * 0.04) * 10, j);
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
