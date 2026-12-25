var GL_STATE_BLEND;
var GL_STATE_OFFSET;
var GL_STATE_CULLING;
var GL_STATE_DEPTH_TEST;
var GL_STATE_WINDING;
var GL_STATE_DEPTH_MASK;
var GlStateSystem;
var GlStateSystemExport;
var initGlStateSystem = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initMapWebGLBlendModesToPixi();
  ({
    BLEND: GL_STATE_BLEND,
    OFFSET: GL_STATE_OFFSET,
    CULLING: GL_STATE_CULLING,
    DEPTH_TEST: GL_STATE_DEPTH_TEST,
    WINDING: GL_STATE_WINDING,
    DEPTH_MASK: GL_STATE_DEPTH_MASK,
  } = STATE_BITS);
  GlStateSystem = class GlStateSystem {
    static {
      __name(this, "_GlStateSystem");
    }
    constructor(renderer) {
      this._invertFrontFace = false;
      this._renderer = renderer;
      this.gl = null;
      this.stateId = 0;
      this.polygonOffset = 0;
      this.blendMode = "none";
      this._blendEq = false;
      this.map = [];
      this.map[GL_STATE_BLEND] = this.setBlend;
      this.map[GL_STATE_OFFSET] = this.setOffset;
      this.map[GL_STATE_CULLING] = this.setCullFace;
      this.map[GL_STATE_DEPTH_TEST] = this.setDepthTest;
      this.map[GL_STATE_WINDING] = this.setFrontFace;
      this.map[GL_STATE_DEPTH_MASK] = this.setDepthMask;
      this.checks = [];
      this.defaultState = StateExport.for2d();
      renderer.renderTarget.onRenderTargetChange.add(this);
    }
    onRenderTargetChange(event) {
      this._invertFrontFace = this._renderer.renderTarget.isFrontFaceInverted(event, event.flipY);
      if (this._cullFace) {
        this.setFrontFace(this._frontFace);
      } else {
        this._frontFaceDirty = true;
      }
    }
    contextChange(gl) {
      this.gl = gl;
      this.blendModesMap = mapWebGLBlendModesToPixi(gl);
      this.resetState();
    }
    set(state) {
      if (!state) {
        state = this.defaultState;
      }
      if (this.stateId !== state.data) {
        let changes = this.stateId ^ state.data;
        let bitIndex = 0;
        for (; changes;) {
          if (changes & 1) {
            this.map[bitIndex].call(this, !!(state.data & (1 << bitIndex)));
          }
          changes >>= 1;
          bitIndex++;
        }
        this.stateId = state.data;
      }
      for (let i = 0; i < this.checks.length; i++) this.checks[i](this, state);
    }
    forceState(state) {
      if (!state) {
        state = this.defaultState;
      }
      for (let i = 0; i < this.map.length; i++) this.map[i].call(this, !!(state.data & (1 << i)));
      for (let i = 0; i < this.checks.length; i++) this.checks[i](this, state);
      this.stateId = state.data;
    }
    setBlend(enabled) {
      this._updateCheck(GlStateSystem._checkBlendMode, enabled);
      this.gl[enabled ? "enable" : "disable"](this.gl.BLEND);
    }
    setOffset(enabled) {
      this._updateCheck(GlStateSystem._checkPolygonOffset, enabled);
      this.gl[enabled ? "enable" : "disable"](this.gl.POLYGON_OFFSET_FILL);
    }
    setDepthTest(enabled) {
      this.gl[enabled ? "enable" : "disable"](this.gl.DEPTH_TEST);
    }
    setDepthMask(enabled) {
      this.gl.depthMask(enabled);
    }
    get depthMaskEnabled() {
      return !!(this.stateId & (1 << GL_STATE_DEPTH_MASK));
    }
    setCullFace(cullFace) {
      this._cullFace = cullFace;
      this.gl[cullFace ? "enable" : "disable"](this.gl.CULL_FACE);
      if (this._cullFace && this._frontFaceDirty) {
        this.setFrontFace(this._frontFace);
      }
    }
    setFrontFace(frontFace) {
      this._frontFace = frontFace;
      this._frontFaceDirty = false;
      let glFrontFace = this._invertFrontFace ? !frontFace : frontFace;
      if (this._glFrontFace !== glFrontFace) {
        this._glFrontFace = glFrontFace;
        this.gl.frontFace(this.gl[glFrontFace ? "CW" : "CCW"]);
      }
    }
    setBlendMode(blendMode) {
      if (!this.blendModesMap[blendMode]) {
        blendMode = "normal";
      }
      if (blendMode === this.blendMode) return;
      this.blendMode = blendMode;
      let glBlendMode = this.blendModesMap[blendMode];
      let gl = this.gl;
      if (glBlendMode.length === 2) {
        gl.blendFunc(glBlendMode[0], glBlendMode[1]);
      } else {
        gl.blendFuncSeparate(glBlendMode[0], glBlendMode[1], glBlendMode[2], glBlendMode[3]);
      }
      if (glBlendMode.length === 6) {
        this._blendEq = true;
        gl.blendEquationSeparate(glBlendMode[4], glBlendMode[5]);
      } else {
        if (this._blendEq) {
          this._blendEq = false;
          gl.blendEquationSeparate(gl.FUNC_ADD, gl.FUNC_ADD);
        }
      }
    }
    setPolygonOffset(factor, units) {
      this.gl.polygonOffset(factor, units);
    }
    resetState() {
      this._glFrontFace = false;
      this._frontFace = false;
      this._cullFace = false;
      this._frontFaceDirty = false;
      this._invertFrontFace = false;
      this.gl.frontFace(this.gl.CCW);
      this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, false);
      this.forceState(this.defaultState);
      this._blendEq = true;
      this.blendMode = "";
      this.setBlendMode("normal");
    }
    _updateCheck(check, enabled) {
      let index = this.checks.indexOf(check);
      if (enabled && index === -1) {
        this.checks.push(check);
      } else {
        if (!enabled && index !== -1) {
          this.checks.splice(index, 1);
        }
      }
    }
    static _checkBlendMode(stateSystem, state) {
      stateSystem.setBlendMode(state.blendMode);
    }
    static _checkPolygonOffset(stateSystem, state) {
      stateSystem.setPolygonOffset(1, state.polygonOffset);
    }
    destroy() {
      this.gl = null;
      this.checks.length = 0;
      this._renderer = null;
    }
  };
  GlStateSystem.extension = { type: [ExtensionType.WebGLSystem], name: "state" };
  GlStateSystemExport = GlStateSystem;
});
