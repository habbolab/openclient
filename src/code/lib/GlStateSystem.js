var GL_STATE_BLEND;
var GL_STATE_OFFSET;
var GL_STATE_CULLING;
var GL_STATE_DEPTH_TEST;
var __e_r;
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
    WINDING: __e_r,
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
      this.map[__e_r] = this.setFrontFace;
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
    contextChange(e) {
      this.gl = e;
      this.blendModesMap = mapWebGLBlendModesToPixi(e);
      this.resetState();
    }
    set(e) {
      if (!e) {
        e = this.defaultState;
      }
      if (this.stateId !== e.data) {
        let t = this.stateId ^ e.data;
        let r = 0;
        for (; t;) {
          if (t & 1) {
            this.map[r].call(this, !!(e.data & (1 << r)));
          }
          t >>= 1;
          r++;
        }
        this.stateId = e.data;
      }
      for (let i = 0; i < this.checks.length; i++) this.checks[i](this, e);
    }
    forceState(e) {
      if (!e) {
        e = this.defaultState;
      }
      for (let i = 0; i < this.map.length; i++) this.map[i].call(this, !!(e.data & (1 << i)));
      for (let i = 0; i < this.checks.length; i++) this.checks[i](this, e);
      this.stateId = e.data;
    }
    setBlend(e) {
      this._updateCheck(GlStateSystem._checkBlendMode, e);
      this.gl[e ? "enable" : "disable"](this.gl.BLEND);
    }
    setOffset(e) {
      this._updateCheck(GlStateSystem._checkPolygonOffset, e);
      this.gl[e ? "enable" : "disable"](this.gl.POLYGON_OFFSET_FILL);
    }
    setDepthTest(e) {
      this.gl[e ? "enable" : "disable"](this.gl.DEPTH_TEST);
    }
    setDepthMask(e) {
      this.gl.depthMask(e);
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
      let t = this._invertFrontFace ? !frontFace : frontFace;
      if (this._glFrontFace !== t) {
        this._glFrontFace = t;
        this.gl.frontFace(this.gl[t ? "CW" : "CCW"]);
      }
    }
    setBlendMode(blendMode) {
      if (!this.blendModesMap[blendMode]) {
        blendMode = "normal";
      }
      if (blendMode === this.blendMode) return;
      this.blendMode = blendMode;
      let t = this.blendModesMap[blendMode];
      let r = this.gl;
      if (t.length === 2) {
        r.blendFunc(t[0], t[1]);
      } else {
        r.blendFuncSeparate(t[0], t[1], t[2], t[3]);
      }
      if (t.length === 6) {
        this._blendEq = true;
        r.blendEquationSeparate(t[4], t[5]);
      } else {
        if (this._blendEq) {
          this._blendEq = false;
          r.blendEquationSeparate(r.FUNC_ADD, r.FUNC_ADD);
        }
      }
    }
    setPolygonOffset(e, t) {
      this.gl.polygonOffset(e, t);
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
    _updateCheck(check, t) {
      let index = this.checks.indexOf(check);
      if (t && index === -1) {
        this.checks.push(check);
      } else {
        if (!t && index !== -1) {
          this.checks.splice(index, 1);
        }
      }
    }
    static _checkBlendMode(e, t) {
      e.setBlendMode(t.blendMode);
    }
    static _checkPolygonOffset(e, t) {
      e.setPolygonOffset(1, t.polygonOffset);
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
