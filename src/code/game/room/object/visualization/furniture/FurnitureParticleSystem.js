var FurnitureParticleSystem = class {
  constructor(visualization) {
    this._visualization = visualization;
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
  _isCanvasDetached = false;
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
  _emptyFrameCount = 0;
  dispose() {
    for (let emitter of this._emitters.getValues()) emitter.dispose();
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
  setAnimation(animationId) {
    this._currentEmitter?.reset();
    this._currentEmitter = this._emitters.getValue(animationId) ?? null;
    this._hasIgnited = false;
    this._roomSprite = null;
    this.updateCanvas();
  }
  getSpriteYOffset(scale, direction, layerId) {
    return this._currentEmitter != null && this._currentEmitter.roomObjectSpriteId === layerId
      ? this._currentEmitter.y * this._scaleMultiplier
      : 0;
  }
  controlsSprite(spriteId) {
    return this._currentEmitter?.roomObjectSpriteId === spriteId;
  }
  updateSprites() {
    if (
      !(this._currentEmitter == null || this._roomSprite == null) &&
      (this._canvas != null && !this._isCanvasDetached && (this.applyCanvasToSprite(), this._roomSprite.asset?.width),
      this._hasIgnited && this._currentEmitter.roomObjectSpriteId >= 0)
    ) {
      let sprite = this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId);
      if (sprite != null) {
        sprite.visible = false;
      }
    }
  }
  updateAnimation() {
    if (this._currentEmitter == null || this._roomSprite == null) return;
    let particleScale = 10;
    if (!this._hasIgnited && this._currentEmitter.hasIgnited) {
      this._hasIgnited = true;
    }
    let offsetY = this._offsetY * this._scaleMultiplier;
    this._currentEmitter.update();
    if (!this._hasIgnited) {
      if (this._currentEmitter.hasIgnited && this._canvas == null) {
        this._isCanvasDetached = this.prepareCanvas(this._roomSprite);
      }
      return;
    }
    if (this._currentEmitter.roomObjectSpriteId >= 0) {
      let sprite = this._visualization.getSprite(this._currentEmitter.roomObjectSpriteId);
      if (sprite != null) {
        sprite.visible = false;
      }
    }
    let needsCanvasUpdate = this._canvas == null || this._isCanvasDetached;
    if (needsCanvasUpdate) {
      this.updateCanvas();
    }
    if (this._canvas != null) {
      if (this._currentEmitter.particles.length > 0) this._emptyFrameCount = 0;
      else {
        let maxEmptyFrames = this._blend === 1 ? 1 : this._blend === 0.5 && this._bgColor === 4278190080 ? 10 : 1 / 0;
        if (this._emptyFrameCount >= maxEmptyFrames) return;
        this._emptyFrameCount++;
      }
      this._canvas.lock();
      if (!needsCanvasUpdate || this._bgColor !== 4278190080) {
        if (this._blackOverlayAlphaTransform.alphaMultiplier === 1) {
          this._canvas.fillRect(this._canvas.rect, this._bgColor);
        } else {
          if (this._blackOverlay != null) {
            this._canvas.draw(
              this._blackOverlay,
              this._identityMatrix,
              this._blackOverlayAlphaTransform,
              BlendMode.NORMAL,
              null,
              false,
            );
          }
        }
      }
      for (let particle of this._currentEmitter.particles) {
        let particleY = particle.y;
        let screenX = this._centerX + (((particle.x - particle.z) * particleScale) / 10) * this._scaleMultiplier;
        let screenY =
          this._centerY -
          offsetY +
          (((particleY + (particle.x + particle.z) / 2) * particleScale) / 10) * this._scaleMultiplier;
        let asset = particle.getAsset();
        if (asset != null) {
          let content = asset.asset?.content;
          if (content == null) continue;
          if (particle.fade && particle.alphaMultiplier < 1) {
            this._translationMatrix.identity();
            this._translationMatrix.translate(screenX + asset.offsetX, screenY + asset.offsetY);
            this._particleColorTransform.alphaMultiplier = particle.alphaMultiplier;
            this._canvas.draw(
              content,
              this._translationMatrix,
              this._particleColorTransform,
              BlendMode.NORMAL,
              null,
              false,
            );
          } else {
            let flashPoint = new FlashPoint(screenX + asset.offsetX, screenY + asset.offsetY);
            this._canvas.copyPixels(content, content.rect, flashPoint, null, null, true);
          }
        } else {
          let flashRectangle = new FlashRectangle(screenX - 1, screenY - 1, 2, 2);
          this._canvas.fillRect(flashRectangle, 4294967295);
        }
      }
      this._canvas.unlock();
    }
  }
  parseData(xml) {
    this._size = Number.parseInt(String(xml.attribute("size")), 10);
    this._canvasId =
      String(xml.attribute("canvas_id")).length > 0 ? Number.parseInt(String(xml.attribute("canvas_id")), 10) : -1;
    this._offsetY =
      String(xml.attribute("offset_y")).length > 0 ? Number.parseInt(String(xml.attribute("offset_y")), 10) : 10;
    this._scaleMultiplier = this._size / 64;
    this._blend = String(xml.attribute("blend")).length > 0 ? Number(String(xml.attribute("blend"))) : 1;
    this._blend = Math.min(this._blend, 1);
    this._blackOverlayAlphaTransform.alphaMultiplier = this._blend;
    let bgColorString = String(xml.attribute("bgcolor"));
    this._bgColor = bgColorString.length > 0 ? Number.parseInt(bgColorString, 16) : 4278190080;
    for (let emitterNode of xml.child("emitter").toArray()) {
      let emitterXml = emitterNode;
      let emitterId = Number.parseInt(String(emitterXml.attribute("id")), 10);
      let emitterName = String(emitterXml.attribute("name"));
      let spriteId = Number.parseInt(String(emitterXml.attribute("sprite_id")), 10);
      let furnitureParticleSystemEmitter = new FurnitureParticleSystemEmitter(emitterName, spriteId);
      this._emitters.add(emitterId, furnitureParticleSystemEmitter);
      let maxNumParticles = Number.parseInt(String(emitterXml.attribute("max_num_particles")), 10);
      let particlesPerFrame = Number.parseInt(String(emitterXml.attribute("particles_per_frame")), 10);
      let burstPulse =
        String(emitterXml.attribute("burst_pulse")).length > 0
          ? Number.parseInt(String(emitterXml.attribute("burst_pulse")), 10)
          : 1;
      let fuseTime = Number.parseInt(String(emitterXml.attribute("fuse_time")), 10);
      let simulationXml = emitterXml.child("simulation").toArray()[0];
      let force = Number(String(simulationXml.attribute("force")));
      let direction = Number(String(simulationXml.attribute("direction")));
      let gravity = Number(String(simulationXml.attribute("gravity")));
      let airFriction = Number(String(simulationXml.attribute("airfriction")));
      let shape = String(simulationXml.attribute("shape"));
      let energy = Number(String(simulationXml.attribute("energy")));
      for (let particleNode of emitterXml.child("particles").child("particle").toArray()) {
        let particleXml = particleNode;
        let lifeTime = Number.parseInt(String(particleXml.attribute("lifetime")), 10);
        let isEmitter = String(particleXml.attribute("is_emitter")) !== "false";
        let fade = String(particleXml.attribute("fade")) === "true";
        let frameAssets = [];
        for (let frameNode of particleXml.child("frame").toArray()) {
          let frameXml = frameNode;
          frameAssets.push(this._visualization.assetCollection?.getAsset(String(frameXml.attribute("name"))) ?? null);
        }
        furnitureParticleSystemEmitter.addParticleConfiguration(lifeTime, isEmitter, frameAssets, fade);
      }
      furnitureParticleSystemEmitter.setup(
        maxNumParticles,
        particlesPerFrame,
        force,
        new Vector3d(0, direction, 0),
        gravity,
        airFriction,
        shape,
        energy,
        fuseTime,
        burstPulse,
      );
    }
  }
  copyStateFrom(furnitureParticleSystem) {
    let emitterId = 0;
    if (furnitureParticleSystem?._currentEmitter != null) {
      let index = furnitureParticleSystem._emitters.getValues().indexOf(furnitureParticleSystem._currentEmitter);
      if (index >= 0) {
        emitterId = furnitureParticleSystem._emitters.getKey(index) ?? 0;
      }
    }
    this.setAnimation(emitterId);
    if (this._currentEmitter != null && furnitureParticleSystem?._currentEmitter != null) {
      this._currentEmitter.copyStateFrom(
        furnitureParticleSystem._currentEmitter,
        furnitureParticleSystem._size / this._size,
      );
    }
    this.disposeCanvas();
    this._roomSprite = null;
  }
  updateCanvas() {
    this._emptyFrameCount = 0;
    if (this._isCanvasDetached && !this._hasIgnited) {
      this.disposeCanvas();
    }
    if (!(this._currentEmitter == null || this._canvasId < 0)) {
      this._roomSprite = this._visualization.getSprite(this._canvasId);
      if (this._roomSprite == null || !this.prepareCanvas(this._roomSprite)) {
        if (this._isCanvasDetached) {
          this.disposeCanvas();
        }
        return;
      }
      this._isCanvasDetached = false;
      this._centerX = -this._roomSprite.offsetX;
      this._centerY = -this._roomSprite.offsetY;
      this.applyCanvasToSprite();
    }
  }
  prepareCanvas(roomSprite) {
    let width = roomSprite.asset?.width ?? roomSprite.width;
    let height = roomSprite.asset?.height ?? roomSprite.height;
    return width <= 1 || height <= 1
      ? false
      : (this._canvas != null &&
          (this._canvas.width !== width || this._canvas.height !== height) &&
          this.disposeCanvas(),
        this._canvas == null
          ? ((this._canvas = new BitmapData(width, height, true, this._bgColor)),
            this._blackOverlayAlphaTransform.alphaMultiplier !== 1 &&
              (this._blackOverlay = new BitmapData(
                this._canvas.width,
                this._canvas.height,
                true,
                this._bgColor,
                false,
              )))
          : this._isCanvasDetached || this._canvas.fillRect(this._canvas.rect, this._bgColor),
        true);
  }
  applyCanvasToSprite() {
    if (!(this._roomSprite == null || this._canvas == null)) {
      this._roomSprite.nativeTexture = null;
      this._roomSprite.asset = this._canvas;
    }
  }
  disposeCanvas() {
    this._isCanvasDetached = false;
    this._canvas?.dispose();
    this._canvas = null;
    this._blackOverlay?.dispose();
    this._blackOverlay = null;
  }
};
