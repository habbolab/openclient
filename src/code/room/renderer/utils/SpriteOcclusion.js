var SpriteOcclusion = class {
  constructor(sceneContainer) {
    this._sceneContainer = sceneContainer;
  }
  static {
    __name(this, "SpriteOcclusion");
  }
  _age = 0;
  _remainingCount = 0;
  _source = null;
  _opaqueMask = new Uint32Array(0);
  _coverageGrid = new Uint8Array(0);
  _trackedSprites = [];
  _opaqueRectangles = new Map();
  _occludedFlags = new Uint8Array(0);
  _occludedCount = 0;
  _isApplied = false;
  get applied() {
    return this._isApplied;
  }
  get trackedSprites() {
    return this._trackedSprites.length ? this._trackedSprites : null;
  }
  onSpriteChanged(event) {
    if (!(this._age !== OCCLUSION_WARMUP_FRAMES || this._trackedSprites.length)) {
      if (getSimpleNativeTexture(event, this._source)) {
        this.clear();
      }
    }
  }
  clear = __name(() => {
    this._age = this._remainingCount = 0;
    let source = this._source;
    if (source) {
      this._source = null;
      source.off("update", this.clear);
      source.off("destroy", this.clear);
      source.off("styleChange", this.clear);
      this.resetTracking();
    }
  }, "clear");
  resetTracking() {
    for (let texture of this._opaqueRectangles.keys()) {
      texture.off("update", this.clear);
      removeDestroyCallback(texture, this.clear);
    }
    this._opaqueRectangles.clear();
    if (this._isApplied) {
      this._sceneContainer.setOccludedChildren(null);
      if (this._sceneContainer.onRender === this.onSceneRender) {
        this._sceneContainer.onRender = null;
      }
      this._isApplied = false;
    }
    this._occludedCount = 0;
    this._occludedFlags.fill(0);
    this._trackedSprites.length = 0;
    this._opaqueMask = new Uint32Array(0);
  }
  onSceneRender = __name(() => {
    for (let node = this._sceneContainer; node; node = node.parent) {
      let expectedScale = node === this._sceneContainer.parent ? node.scale.x : 1;
      if (
        node.alpha !== 1 ||
        node.rotation ||
        node.skew.x ||
        node.skew.y ||
        node.scale.x !== expectedScale ||
        node.scale.y !== expectedScale ||
        (expectedScale !== 1 && expectedScale !== 0.5)
      ) {
        this.clear();
        return;
      }
    }
  }, "onSceneRender");
  begin(sortableSprites) {
    let source = sortableSprites[sortableSprites.length >> 1].sprite?.nativeTexture?.source;
    if (
      !source ||
      source.destroyed ||
      source.resolution !== 1 ||
      source.width * source.height > 512 * 512 ||
      source.style.scaleMode !== "nearest" ||
      this._sceneContainer.onRender
    )
      return;
    let sampleCount = 0;
    for (let i = 0; i < 16; i++)
      if (sortableSprites[(sortableSprites.length * i) >> 4].sprite?.nativeTexture?.source === source) {
        sampleCount++;
      }
    if (sampleCount < 8) return;
    let opaqueMaskForTextureSource = BitmapDataAsset.createOpaqueMaskForTextureSource(source);
    if (opaqueMaskForTextureSource !== void 0) {
      this._source = source;
      source.on("update", this.clear);
      source.on("destroy", this.clear);
      source.on("styleChange", this.clear);
      if (opaqueMaskForTextureSource) {
        this._opaqueMask = opaqueMaskForTextureSource;
        if (this._coverageGrid.length) {
          this._coverageGrid.fill(0);
        } else {
          this._coverageGrid = new Uint8Array(OCCLUSION_GRID_SIZE * OCCLUSION_GRID_SIZE);
        }
        if (this._occludedFlags.length < sortableSprites.length) {
          this._occludedFlags = new Uint8Array(sortableSprites.length);
        }
        this._trackedSprites.length = sortableSprites.length;
        this._trackedSprites.fill(null);
        this._remainingCount = sortableSprites.length;
      }
    }
  }
  update(sortableSprites, displaySprites, offsetX, offsetY) {
    if (
      this._source &&
      !this._trackedSprites.length &&
      sortableSprites[sortableSprites.length >> 1].sprite?.nativeTexture?.source !== this._source
    ) {
      this.clear();
    }
    if (this._age < OCCLUSION_WARMUP_FRAMES && ++this._age === OCCLUSION_WARMUP_FRAMES) {
      this.begin(sortableSprites);
    }
    if (this._remainingCount === 0) return;
    offsetX += OCCLUSION_MAX_SPRITE_SIZE;
    offsetY += OCCLUSION_MAX_SPRITE_SIZE;
    let stopCount = Math.max(0, this._remainingCount - OCCLUSION_SPRITES_PER_UPDATE);
    for (; this._remainingCount > stopCount;) {
      let index = --this._remainingCount;
      let sortableSprite = sortableSprites[index];
      let simpleNativeTexture = getSimpleNativeTexture(sortableSprite.sprite, this._source);
      if (!simpleNativeTexture) continue;
      let displaySprite = displaySprites[index];
      let pixiContainer = displaySprite.getPixiContainer();
      if (
        !pixiContainer.renderable ||
        !pixiContainer.visible ||
        !pixiContainer.isSimple ||
        !pixiContainer.includeInBuild ||
        pixiContainer.parentRenderLayer ||
        pixiContainer.children.length ||
        displaySprite.nativeTexture !== simpleNativeTexture
      )
        continue;
      let { width: frameWidth, height: frameHeight } = simpleNativeTexture.frame;
      let spriteX = sortableSprite.x + offsetX + (simpleNativeTexture.trim?.x ?? 0);
      let spriteY = sortableSprite.y + offsetY + (simpleNativeTexture.trim?.y ?? 0);
      if (
        !Number.isInteger(spriteX) ||
        !Number.isInteger(spriteY) ||
        spriteX < OCCLUSION_EDGE_MARGIN ||
        spriteY < OCCLUSION_EDGE_MARGIN ||
        spriteX + frameWidth + OCCLUSION_EDGE_MARGIN > OCCLUSION_GRID_SIZE * OCCLUSION_CELL_SIZE ||
        spriteY + frameHeight + OCCLUSION_EDGE_MARGIN > OCCLUSION_GRID_SIZE * OCCLUSION_CELL_SIZE
      )
        continue;
      let opaqueRectangle = this._opaqueRectangles.get(simpleNativeTexture);
      if (!opaqueRectangle) {
        let frame = simpleNativeTexture.frame;
        let trim = simpleNativeTexture.trim ?? simpleNativeTexture.orig;
        if (
          this._opaqueRectangles.size >= 32 ||
          frameWidth > OCCLUSION_MAX_SPRITE_SIZE ||
          frameHeight > OCCLUSION_MAX_SPRITE_SIZE ||
          frameWidth <= 0 ||
          frameHeight <= 0 ||
          frameWidth !== trim.width ||
          frameHeight !== trim.height ||
          !Number.isInteger(frameWidth) ||
          !Number.isInteger(frameHeight) ||
          !Number.isInteger(frame.x) ||
          !Number.isInteger(frame.y) ||
          frame.x < 0 ||
          frame.y < 0 ||
          frame.x + frameWidth > simpleNativeTexture.source.width ||
          frame.y + frameHeight > simpleNativeTexture.source.height
        )
          continue;
        opaqueRectangle = findLargestOpaqueRectangle(simpleNativeTexture, this._opaqueMask);
        this._opaqueRectangles.set(simpleNativeTexture, opaqueRectangle);
        simpleNativeTexture.on("update", this.clear);
        addDestroyCallback(simpleNativeTexture, this.clear);
      }
      this._trackedSprites[index] = displaySprite;
      if (this.covered(spriteX, spriteY, frameWidth, frameHeight)) {
        this._occludedFlags[index] = 1;
        this._occludedCount++;
      } else {
        if (pixiContainer.alpha === 1) {
          this.cover(
            spriteX + opaqueRectangle.x,
            spriteY + opaqueRectangle.y,
            opaqueRectangle.width,
            opaqueRectangle.height,
          );
        }
      }
    }
    if (!this._remainingCount) {
      this._opaqueMask = new Uint32Array(0);
      if (this._occludedCount >= 512 && !this._sceneContainer.onRender) {
        this._sceneContainer.setOccludedChildren(this._occludedFlags);
        this._sceneContainer.onRender = this.onSceneRender;
        this._isApplied = true;
      } else {
        this.resetTracking();
      }
    }
  }
  covered(x, y, width, height) {
    let firstColumn = Math.floor((x - OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    let endColumn = Math.ceil((x + width + OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    let endRow = Math.ceil((y + height + OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    for (let i = Math.floor((y - OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE); i < endRow; i++) {
      let rowStart = i * OCCLUSION_GRID_SIZE;
      for (let j = firstColumn; j < endColumn; j++) if (!this._coverageGrid[rowStart + j]) return false;
    }
    return true;
  }
  cover(x, y, width, height) {
    let firstColumn = Math.ceil((x + OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    let endColumn = Math.floor((x + width - OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    let endRow = Math.floor((y + height - OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE);
    if (!(firstColumn >= endColumn))
      for (let i = Math.ceil((y + OCCLUSION_EDGE_MARGIN) / OCCLUSION_CELL_SIZE); i < endRow; i++)
        this._coverageGrid.fill(1, i * OCCLUSION_GRID_SIZE + firstColumn, i * OCCLUSION_GRID_SIZE + endColumn);
  }
};
