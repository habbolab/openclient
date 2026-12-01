var FurnitureParticleSystem = class {
  constructor(e) {
    this._visualization = e;
    this._blackOverlayAlphaTransform.alphaMultiplier = 1;
  }
  static {
    __name(this, "FurnitureParticleSystem");
  }
  _emitters = new HabboMap();
  _size = 0;
  _canvasId = -1;
  _offsetY = 0;
  _currentEmitter = null;
  _canvas = null;
  _roomSprite = null;
  _hasIgnited = false;
  _centerX = 0;
  _centerY = 0;
  _scaleMultiplier = 1;
  _blackOverlay = null;
  _blackOverlayAlphaTransform = new ColorTransform();
  _particleColorTransform = new ColorTransform();
  _identityMatrix = new FlashMatrix();
  _translationMatrix = new FlashMatrix();
  _blend = 1;
  _bgColor = 4278190080;
  dispose() {
    for (let e of this._emitters.getValues()) e.dispose();
    this._emitters.dispose();
    this.disposeCanvas();
    this._roomSprite = null;
  }
  reset() {
    this._currentEmitter?.reset();
    this._currentEmitter = null;
    this._hasIgnited = false;
    this._roomSprite = null;
    this.updateCanvas();
  }
  setAnimation(e) {
    this._currentEmitter?.reset();
    this._currentEmitter = this._emitters.getValue(e) ?? null;
    this._hasIgnited = false;
    this._roomSprite = null;
    this.updateCanvas();
  }
  getSpriteYOffset(e, t, r) {
    return this._currentEmitter != null && this._currentEmitter.roomObjectSpriteId === r
      ? this._currentEmitter.y * this._scaleMultiplier
      : 0;
  }
  controlsSprite(e) {
    return this._currentEmitter?.roomObjectSpriteId === e;
  }
  updateSprites() {
    if (
      !(this._currentEmitter == null || this._roomSprite == null) &&
      (this._canvas != null && (this.applyCanvasToSprite(), this._roomSprite.asset?.width),
      this._hasIgnited && this._currentEmitter.roomObjectSpriteId >= 0)
    ) {
      let e = this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId);
      if (e != null) {
        e.visible = false;
      }
    }
  }
  updateAnimation() {
    if (this._currentEmitter == null || this._roomSprite == null) return;
    let e = 10;
    !this._hasIgnited && this._currentEmitter.hasIgnited && (this._hasIgnited = !0);
    let t = this._offsetY * this._scaleMultiplier;
    if ((this._currentEmitter.update(), !!this._hasIgnited)) {
      if (this._currentEmitter.roomObjectSpriteId >= 0) {
        let r = this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId);
        r != null && (r.visible = !1);
      }
      if ((this._canvas == null && this.updateCanvas(), this._canvas != null)) {
        (this._canvas.lock(),
          this._blackOverlayAlphaTransform.alphaMultiplier === 1
            ? this._canvas.fillRect(this._canvas.rect, this._bgColor)
            : this._blackOverlay != null &&
              this._canvas.draw(
                this._blackOverlay,
                this._identityMatrix,
                this._blackOverlayAlphaTransform,
                BlendMode.NORMAL,
                null,
                !1,
              ));
        for (let r of this._currentEmitter.particles) {
          let a = r.y,
            s = this._centerX + (((r.x - r.z) * e) / 10) * this._scaleMultiplier,
            o = this._centerY - t + (((a + (r.x + r.z) / 2) * e) / 10) * this._scaleMultiplier,
            d = r.getAsset();
          if (d != null) {
            let c = d.asset?.content;
            if (c == null) continue;
            if (r.fade && r.alphaMultiplier < 1)
              (this._translationMatrix.identity(),
                this._translationMatrix.translate(s + d.offsetX, o + d.offsetY),
                (this._particleColorTransform.alphaMultiplier = r.alphaMultiplier),
                this._canvas.draw(
                  c,
                  this._translationMatrix,
                  this._particleColorTransform,
                  BlendMode.NORMAL,
                  null,
                  !1,
                ));
            else {
              let f = new FlashPoint(s + d.offsetX, o + d.offsetY);
              this._canvas.copyPixels(c, c.rect, f, null, null, !0);
            }
          } else {
            let c = new FlashRectangle(s - 1, o - 1, 2, 2);
            this._canvas.fillRect(c, 4294967295);
          }
        }
        this._canvas.unlock();
      }
    }
  }
  parseData(e) {
    this._size = Number.parseInt(String(e.attribute("size")), 10);
    this._canvasId =
      String(e.attribute("canvas_id")).length > 0 ? Number.parseInt(String(e.attribute("canvas_id")), 10) : -1;
    this._offsetY =
      String(e.attribute("offset_y")).length > 0 ? Number.parseInt(String(e.attribute("offset_y")), 10) : 10;
    this._scaleMultiplier = this._size / 64;
    this._blend = String(e.attribute("blend")).length > 0 ? Number(String(e.attribute("blend"))) : 1;
    this._blend = Math.min(this._blend, 1);
    this._blackOverlayAlphaTransform.alphaMultiplier = this._blend;
    let t = String(e.attribute("bgcolor"));
    this._bgColor = t.length > 0 ? Number.parseInt(t, 16) : 4278190080;
    for (let r of e.child("emitter").toArray()) {
      let a = r;
      let s = Number.parseInt(String(a.attribute("id")), 10);
      let o = String(a.attribute("name"));
      let d = Number.parseInt(String(a.attribute("sprite_id")), 10);
      let c = new FurnitureParticleSystemEmitter(o, d);
      this._emitters.add(s, c);
      let f = Number.parseInt(String(a.attribute("max_num_particles")), 10);
      let l = Number.parseInt(String(a.attribute("particles_per_frame")), 10);
      let b =
        String(a.attribute("burst_pulse")).length > 0 ? Number.parseInt(String(a.attribute("burst_pulse")), 10) : 1;
      let _ = Number.parseInt(String(a.attribute("fuse_time")), 10);
      let u = a.child("simulation").toArray()[0];
      let p = Number(String(u.attribute("force")));
      let m = Number(String(u.attribute("direction")));
      let v = Number(String(u.attribute("gravity")));
      let w = Number(String(u.attribute("airfriction")));
      let I = String(u.attribute("shape"));
      let C = Number(String(u.attribute("energy")));
      for (let E of a.child("particles").child("particle").toArray()) {
        let R = E;
        let k = Number.parseInt(String(R.attribute("lifetime")), 10);
        let S = String(R.attribute("is_emitter")) !== "false";
        let G = String(R.attribute("fade")) === "true";
        let z = [];
        for (let Y of R.child("frame").toArray()) {
          let X = Y;
          z.push(this._visualization.assetCollection?.getAsset(String(X.attribute("name"))) ?? null);
        }
        c.addParticleConfiguration(k, S, z, G);
      }
      c.setup(f, l, p, new Vector3d(0, m, 0), v, w, I, C, _, b);
    }
  }
  copyStateFrom(e) {
    let t = 0;
    if (e?._currentEmitter != null) {
      let a = e._emitters.getValues().indexOf(e._currentEmitter);
      if (a >= 0) {
        t = e._emitters.getKey(a) ?? 0;
      }
    }
    this.setAnimation(t);
    if (this._currentEmitter != null && e?._currentEmitter != null) {
      this._currentEmitter.copyStateFrom(e._currentEmitter, e._size / this._size);
    }
    this.disposeCanvas();
    this._roomSprite = null;
  }
  updateCanvas() {
    if (
      this._currentEmitter == null ||
      this._canvasId < 0 ||
      ((this._roomSprite = this._visualization.getSprite(this._canvasId)), this._roomSprite == null)
    )
      return;
    let e = this._roomSprite.asset?.width ?? this._roomSprite.width;
    let t = this._roomSprite.asset?.height ?? this._roomSprite.height;
    if (!(e <= 1 || t <= 1)) {
      if (this._canvas != null && (this._canvas.width !== e || this._canvas.height !== t)) {
        this.disposeCanvas();
      }
      if (this._canvas == null) {
        this._canvas = new BitmapData(e, t, true, this._bgColor);
        if (this._blackOverlayAlphaTransform.alphaMultiplier !== 1) {
          this._blackOverlay = new BitmapData(this._canvas.width, this._canvas.height, true, this._bgColor);
        }
      }
      this._centerX = -this._roomSprite.offsetX;
      this._centerY = -this._roomSprite.offsetY;
      this.applyCanvasToSprite();
      if (this._canvas != null) {
        this._canvas.fillRect(this._canvas.rect, this._bgColor);
      }
      if (this._blackOverlay != null) {
        this._blackOverlay.fillRect(this._blackOverlay.rect, this._bgColor);
      }
    }
  }
  applyCanvasToSprite() {
    if (!(this._roomSprite == null || this._canvas == null)) {
      this._roomSprite.nativeTexture = null;
      this._roomSprite.asset = this._canvas;
    }
  }
  disposeCanvas() {
    this._canvas?.dispose();
    this._canvas = null;
    this._blackOverlay?.dispose();
    this._blackOverlay = null;
  }
};
