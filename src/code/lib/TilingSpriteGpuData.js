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
  constructor(e) {
    this._state = StateExport.default2d;
    this._renderer = e;
    this._managedTilingSprites = new GCManagedHash({ renderer: e, type: "renderable", name: "tilingSprite" });
  }
  validateRenderable(e) {
    let t = this._getTilingSpriteData(e);
    let r = t.canBatch;
    this._updateCanBatch(e);
    let a = t.canBatch;
    if (a && a === r) {
      let { batchableMesh: s } = t;
      return !s._batcher.checkAndUpdateTexture(s, e.texture);
    }
    return r !== a;
  }
  addRenderable(e, t) {
    let r = this._renderer.renderPipes.batch;
    this._updateCanBatch(e);
    let a = this._getTilingSpriteData(e);
    let { geometry: s, canBatch: o } = a;
    if (o) {
      if (!a.batchableMesh) {
        a.batchableMesh = new BatchableMesh();
      }
      let d = a.batchableMesh;
      if (e.didViewUpdate) {
        this._updateBatchableMesh(e);
        d.geometry = s;
        d.renderable = e;
        d.transform = e.groupTransform;
        d.setTexture(e._texture);
      }
      d.roundPixels = this._renderer._roundPixels | e._roundPixels;
      r.addToBatch(d, t);
    } else {
      r.break(t);
      if (!a.shader) {
        a.shader = new TilingSpriteShader();
      }
      this.updateRenderable(e);
      t.add(e);
    }
  }
  execute(e) {
    let t = this._renderer;
    let { shader: r } = this._getTilingSpriteData(e);
    r.groups[0] = t.globalUniforms.bindGroup;
    let a = r.resources.localUniforms.uniforms;
    a.uTransformMatrix = e.groupTransform;
    a.uRound = t._roundPixels | e._roundPixels;
    color32BitToUniform(e.groupColorAlpha, a.uColor, 0);
    this._state.blendMode = getAdjustedBlendModeBlend(e.groupBlendMode, e.texture._source);
    t.encoder.draw({ geometry: sharedQuadGeometry, shader: r, state: this._state });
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
    let t = new TilingSpriteGpuData();
    t.renderable = e;
    e._gpuData[this._renderer.uid] = t;
    this._managedTilingSprites.add(e);
    return t;
  }
  _updateBatchableMesh(e) {
    let t = this._getTilingSpriteData(e);
    let { geometry: r } = t;
    let a = e.texture.source.style;
    if (a.addressMode !== "repeat") {
      a.addressMode = "repeat";
      a.update();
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
    let r = e.texture;
    let a = true;
    if (this._renderer.type === RendererType.WEBGL) {
      a = this._renderer.context.supports.nonPowOf2wrapping;
    }
    t.canBatch = r.textureMatrix.isSimple && (a || r.source.isPowerOfTwo);
    return t.canBatch;
  }
};
TilingSpritePipe.extension = { type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes], name: "tilingSprite" };
extensions.add(CanvasTilingSpritePipe);
extensions.add(TilingSpritePipe);
