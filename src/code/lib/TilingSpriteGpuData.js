var sharedQuadGeometry = new QuadGeometry();
var TilingSpriteGpuData = class {
  static {
    __name(this, "TilingSpriteGpuData");
  }
  constructor() {
    this.canBatch = true;
    this.geometry = new MeshGeometryExport({
      indices: sharedQuadGeometry.indices.slice(),
      positions: sharedQuadGeometry.positions.slice(),
      uvs: sharedQuadGeometry.uvs.slice(),
    });
  }
  destroy() {
    this.geometry.destroy();
    this.shader?.destroy();
  }
};
var TilingSpritePipe = class {
  static {
    __name(this, "TilingSpritePipe");
  }
  constructor(renderer) {
    this._state = StateExport.default2d;
    this._renderer = renderer;
    this._managedTilingSprites = new GCManagedHash({ renderer, type: "renderable", name: "tilingSprite" });
  }
  validateRenderable(tilingSprite) {
    let data = this._getTilingSpriteData(tilingSprite);
    let canBatch = data.canBatch;
    this._updateCanBatch(tilingSprite);
    let canBatchNow = data.canBatch;
    if (canBatchNow && canBatchNow === canBatch) {
      let { batchableMesh } = data;
      return !batchableMesh._batcher.checkAndUpdateTexture(batchableMesh, tilingSprite.texture);
    }
    return canBatch !== canBatchNow;
  }
  addRenderable(tilingSprite, instructionSet) {
    let batch = this._renderer.renderPipes.batch;
    this._updateCanBatch(tilingSprite);
    let data = this._getTilingSpriteData(tilingSprite);
    let { geometry, canBatch } = data;
    if (canBatch) {
      if (!data.batchableMesh) {
        data.batchableMesh = new BatchableMesh();
      }
      let batchableMesh = data.batchableMesh;
      if (tilingSprite.didViewUpdate) {
        this._updateBatchableMesh(tilingSprite);
        batchableMesh.geometry = geometry;
        batchableMesh.renderable = tilingSprite;
        batchableMesh.transform = tilingSprite.groupTransform;
        batchableMesh.setTexture(tilingSprite._texture);
      }
      batchableMesh.roundPixels = this._renderer._roundPixels | tilingSprite._roundPixels;
      batch.addToBatch(batchableMesh, instructionSet);
    } else {
      batch.break(instructionSet);
      if (!data.shader) {
        data.shader = new TilingSpriteShader();
      }
      this.updateRenderable(tilingSprite);
      instructionSet.add(tilingSprite);
    }
  }
  execute(tilingSprite) {
    let renderer = this._renderer;
    let { shader } = this._getTilingSpriteData(tilingSprite);
    shader.groups[0] = renderer.globalUniforms.bindGroup;
    let uniforms = shader.resources.localUniforms.uniforms;
    uniforms.uTransformMatrix = tilingSprite.groupTransform;
    uniforms.uRound = renderer._roundPixels | tilingSprite._roundPixels;
    color32BitToUniform(tilingSprite.groupColorAlpha, uniforms.uColor, 0);
    this._state.blendMode = getAdjustedBlendModeBlend(tilingSprite.groupBlendMode, tilingSprite.texture._source);
    renderer.encoder.draw({ geometry: sharedQuadGeometry, shader, state: this._state });
  }
  updateRenderable(tilingSprite) {
    let data = this._getTilingSpriteData(tilingSprite);
    let { canBatch } = data;
    if (canBatch) {
      let { batchableMesh } = data;
      if (tilingSprite.didViewUpdate) {
        this._updateBatchableMesh(tilingSprite);
      }
      batchableMesh._batcher.updateElement(batchableMesh);
    } else if (tilingSprite.didViewUpdate) {
      let { shader } = data;
      shader.updateUniforms(
        tilingSprite.width,
        tilingSprite.height,
        tilingSprite._tileTransform.matrix,
        tilingSprite.anchor.x,
        tilingSprite.anchor.y,
        tilingSprite.texture,
      );
    }
  }
  _getTilingSpriteData(tilingSprite) {
    return tilingSprite._gpuData[this._renderer.uid] || this._initTilingSpriteData(tilingSprite);
  }
  _initTilingSpriteData(tilingSprite) {
    let tilingSpriteGpuData = new TilingSpriteGpuData();
    tilingSpriteGpuData.renderable = tilingSprite;
    tilingSprite._gpuData[this._renderer.uid] = tilingSpriteGpuData;
    this._managedTilingSprites.add(tilingSprite);
    return tilingSpriteGpuData;
  }
  _updateBatchableMesh(tilingSprite) {
    let data = this._getTilingSpriteData(tilingSprite);
    let { geometry } = data;
    let style = tilingSprite.texture.source.style;
    if (style.addressMode !== "repeat") {
      style.addressMode = "repeat";
      style.update();
    }
    setUvs(tilingSprite, geometry.uvs);
    setPositions(tilingSprite, geometry.positions);
  }
  destroy() {
    this._managedTilingSprites.destroy();
    this._renderer = null;
  }
  _updateCanBatch(tilingSprite) {
    let data = this._getTilingSpriteData(tilingSprite);
    let texture = tilingSprite.texture;
    let supportsNonPow2Wrapping = true;
    if (this._renderer.type === RendererType.WEBGL) {
      supportsNonPow2Wrapping = this._renderer.context.supports.nonPowOf2wrapping;
    }
    data.canBatch = texture.textureMatrix.isSimple && (supportsNonPow2Wrapping || texture.source.isPowerOfTwo);
    return data.canBatch;
  }
};
TilingSpritePipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "tilingSprite" };
extensions.add(CanvasTilingSpritePipe);
extensions.add(TilingSpritePipe);
