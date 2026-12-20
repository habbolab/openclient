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
  validateRenderable(e) {
    let t = this._getTilingSpriteData(e);
    let canBatch = t.canBatch;
    this._updateCanBatch(e);
    let canBatch2 = t.canBatch;
    if (canBatch2 && canBatch2 === canBatch) {
      let { batchableMesh: s } = t;
      return !s._batcher.checkAndUpdateTexture(s, e.texture);
    }
    return canBatch !== canBatch2;
  }
  addRenderable(e, t) {
    let batch = this._renderer.renderPipes.batch;
    this._updateCanBatch(e);
    let a = this._getTilingSpriteData(e);
    let { geometry: s, canBatch: o } = a;
    if (o) {
      if (!a.batchableMesh) {
        a.batchableMesh = new BatchableMesh();
      }
      let batchableMesh = a.batchableMesh;
      if (e.didViewUpdate) {
        this._updateBatchableMesh(e);
        batchableMesh.geometry = s;
        batchableMesh.renderable = e;
        batchableMesh.transform = e.groupTransform;
        batchableMesh.setTexture(e._texture);
      }
      batchableMesh.roundPixels = this._renderer._roundPixels | e._roundPixels;
      batch.addToBatch(batchableMesh, t);
    } else {
      batch.break(t);
      if (!a.shader) {
        a.shader = new TilingSpriteShader();
      }
      this.updateRenderable(e);
      t.add(e);
    }
  }
  execute(e) {
    let renderer = this._renderer;
    let { shader: r } = this._getTilingSpriteData(e);
    r.groups[0] = renderer.globalUniforms.bindGroup;
    let uniforms = r.resources.localUniforms.uniforms;
    uniforms.uTransformMatrix = e.groupTransform;
    uniforms.uRound = renderer._roundPixels | e._roundPixels;
    color32BitToUniform(e.groupColorAlpha, uniforms.uColor, 0);
    this._state.blendMode = getAdjustedBlendModeBlend(e.groupBlendMode, e.texture._source);
    renderer.encoder.draw({ geometry: sharedQuadGeometry, shader: r, state: this._state });
  }
  updateRenderable(e) {
    let t = this._getTilingSpriteData(e);
    let { canBatch: r } = t;
    if (r) {
      let { batchableMesh: a } = t;
      if (e.didViewUpdate) {
        this._updateBatchableMesh(e);
      }
      a._batcher.updateElement(a);
    } else if (e.didViewUpdate) {
      let { shader: a } = t;
      a.updateUniforms(e.width, e.height, e._tileTransform.matrix, e.anchor.x, e.anchor.y, e.texture);
    }
  }
  _getTilingSpriteData(e) {
    return e._gpuData[this._renderer.uid] || this._initTilingSpriteData(e);
  }
  _initTilingSpriteData(e) {
    let tilingSpriteGpuData = new TilingSpriteGpuData();
    tilingSpriteGpuData.renderable = e;
    e._gpuData[this._renderer.uid] = tilingSpriteGpuData;
    this._managedTilingSprites.add(e);
    return tilingSpriteGpuData;
  }
  _updateBatchableMesh(e) {
    let t = this._getTilingSpriteData(e);
    let { geometry: r } = t;
    let style = e.texture.source.style;
    if (style.addressMode !== "repeat") {
      style.addressMode = "repeat";
      style.update();
    }
    setUvs(e, r.uvs);
    setPositions(e, r.positions);
  }
  destroy() {
    this._managedTilingSprites.destroy();
    this._renderer = null;
  }
  _updateCanBatch(e) {
    let t = this._getTilingSpriteData(e);
    let texture = e.texture;
    let a = true;
    if (this._renderer.type === RendererType.WEBGL) {
      a = this._renderer.context.supports.nonPowOf2wrapping;
    }
    t.canBatch = texture.textureMatrix.isSimple && (a || texture.source.isPowerOfTwo);
    return t.canBatch;
  }
};
TilingSpritePipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "tilingSprite" };
extensions.add(CanvasTilingSpritePipe);
extensions.add(TilingSpritePipe);
