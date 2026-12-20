var GlobalUniformSystem;
var initGlobalUniformSystem = __esm(() => {
  "use strict";

  initExtensions();
  initMatrix();
  initPoint();
  initColor32BitToUniform();
  initBindGroup();
  initRendererType();
  initUniformGroup();
  GlobalUniformSystem = class {
    static {
      __name(this, "GlobalUniformSystem");
    }
    constructor(renderer) {
      this._stackIndex = 0;
      this._globalUniformDataStack = [];
      this._uniformsPool = [];
      this._activeUniforms = [];
      this._bindGroupPool = [];
      this._activeBindGroups = [];
      this._renderer = renderer;
    }
    reset() {
      this._stackIndex = 0;
      for (let i = 0; i < this._activeUniforms.length; i++) this._uniformsPool.push(this._activeUniforms[i]);
      for (let i = 0; i < this._activeBindGroups.length; i++) this._bindGroupPool.push(this._activeBindGroups[i]);
      this._activeUniforms.length = 0;
      this._activeBindGroups.length = 0;
    }
    start(e) {
      this.reset();
      this.push(e);
    }
    bind({ size: e, projectionMatrix: t, worldTransformMatrix: r, worldColor: a, offset: s }) {
      let renderTarget = this._renderer.renderTarget.renderTarget;
      let d = this._stackIndex
        ? this._globalUniformDataStack[this._stackIndex - 1]
        : {
            projectionData: renderTarget,
            worldTransformMatrix: new Matrix(),
            worldColor: 4294967295,
            offset: new Point(),
          };
      let c = {
        projectionMatrix: t || this._renderer.renderTarget.projectionMatrix,
        resolution: e || renderTarget.size,
        worldTransformMatrix: r || d.worldTransformMatrix,
        worldColor: a || d.worldColor,
        offset: s || d.offset,
        bindGroup: null,
      };
      let f = this._uniformsPool.pop() || this._createUniforms();
      this._activeUniforms.push(f);
      let uniforms = f.uniforms;
      uniforms.uProjectionMatrix = c.projectionMatrix;
      uniforms.uResolution = c.resolution;
      uniforms.uWorldTransformMatrix.copyFrom(c.worldTransformMatrix);
      uniforms.uWorldTransformMatrix.tx -= c.offset.x;
      uniforms.uWorldTransformMatrix.ty -= c.offset.y;
      color32BitToUniform(c.worldColor, uniforms.uWorldColorAlpha, 0);
      f.update();
      let b;
      if (this._renderer.renderPipes.uniformBatch) {
        b = this._renderer.renderPipes.uniformBatch.getUniformBindGroup(f, false);
      } else {
        b = this._bindGroupPool.pop() || new BindGroup();
        this._activeBindGroups.push(b);
        b.setResource(f, 0);
      }
      c.bindGroup = b;
      this._currentGlobalUniformData = c;
    }
    push(e) {
      this.bind(e);
      this._globalUniformDataStack[this._stackIndex++] = this._currentGlobalUniformData;
    }
    pop() {
      this._currentGlobalUniformData = this._globalUniformDataStack[--this._stackIndex - 1];
      if (this._renderer.type === RendererType.WEBGL) {
        this._currentGlobalUniformData.bindGroup.resources[0].update();
      }
    }
    get bindGroup() {
      return this._currentGlobalUniformData.bindGroup;
    }
    get globalUniformData() {
      return this._currentGlobalUniformData;
    }
    get uniformGroup() {
      return this._currentGlobalUniformData.bindGroup.resources[0];
    }
    _createUniforms() {
      return new UniformGroupExport(
        {
          uProjectionMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
          uWorldTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
          uWorldColorAlpha: { value: new Float32Array(4), type: "vec4<f32>" },
          uResolution: { value: [0, 0], type: "vec2<f32>" },
        },
        { isStatic: true },
      );
    }
    destroy() {
      this._renderer = null;
      this._globalUniformDataStack.length = 0;
      this._uniformsPool.length = 0;
      this._activeUniforms.length = 0;
      this._bindGroupPool.length = 0;
      this._activeBindGroups.length = 0;
      this._currentGlobalUniformData = null;
    }
  };
  GlobalUniformSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "globalUniforms",
  };
});
