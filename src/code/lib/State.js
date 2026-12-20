var blendModeIds;
var STATE_BITS;
var STATE_BIT_BLEND;
var STATE_BIT_OFFSET;
var STATE_BIT_CULLING;
var STATE_BIT_DEPTH_TEST;
var WINDING;
var STATE_BIT_DEPTH_MASK;
var State;
var StateExport;
var initState = __esm(() => {
  "use strict";

  blendModeIds = {
    normal: 0,
    add: 1,
    multiply: 2,
    screen: 3,
    overlay: 4,
    erase: 5,
    "normal-npm": 6,
    "add-npm": 7,
    "screen-npm": 8,
    min: 9,
    max: 10,
  };
  STATE_BITS = { BLEND: 0, OFFSET: 1, CULLING: 2, DEPTH_TEST: 3, WINDING: 4, DEPTH_MASK: 5 };
  ({
    BLEND: STATE_BIT_BLEND,
    OFFSET: STATE_BIT_OFFSET,
    CULLING: STATE_BIT_CULLING,
    DEPTH_TEST: STATE_BIT_DEPTH_TEST,
    WINDING: WINDING,
    DEPTH_MASK: STATE_BIT_DEPTH_MASK,
  } = STATE_BITS);
  State = class State {
    static {
      __name(this, "_State");
    }
    constructor() {
      this.data = 0;
      this.blendMode = "normal";
      this.polygonOffset = 0;
      this.blend = true;
      this.depthMask = true;
    }
    get blend() {
      return !!(this.data & (1 << STATE_BIT_BLEND));
    }
    set blend(e) {
      if (!!(this.data & (1 << STATE_BIT_BLEND)) !== e) {
        this.data ^= 1 << STATE_BIT_BLEND;
      }
    }
    get offsets() {
      return !!(this.data & (1 << STATE_BIT_OFFSET));
    }
    set offsets(e) {
      if (!!(this.data & (1 << STATE_BIT_OFFSET)) !== e) {
        this.data ^= 1 << STATE_BIT_OFFSET;
      }
    }
    set cullMode(e) {
      if (e === "none") {
        this.culling = false;
        return;
      }
      this.culling = true;
      this.clockwiseFrontFace = e === "front";
    }
    get cullMode() {
      return this.culling ? (this.clockwiseFrontFace ? "front" : "back") : "none";
    }
    get culling() {
      return !!(this.data & (1 << STATE_BIT_CULLING));
    }
    set culling(e) {
      if (!!(this.data & (1 << STATE_BIT_CULLING)) !== e) {
        this.data ^= 1 << STATE_BIT_CULLING;
      }
    }
    get depthTest() {
      return !!(this.data & (1 << STATE_BIT_DEPTH_TEST));
    }
    set depthTest(e) {
      if (!!(this.data & (1 << STATE_BIT_DEPTH_TEST)) !== e) {
        this.data ^= 1 << STATE_BIT_DEPTH_TEST;
      }
    }
    get depthMask() {
      return !!(this.data & (1 << STATE_BIT_DEPTH_MASK));
    }
    set depthMask(e) {
      if (!!(this.data & (1 << STATE_BIT_DEPTH_MASK)) !== e) {
        this.data ^= 1 << STATE_BIT_DEPTH_MASK;
      }
    }
    get clockwiseFrontFace() {
      return !!(this.data & (1 << WINDING));
    }
    set clockwiseFrontFace(e) {
      if (!!(this.data & (1 << WINDING)) !== e) {
        this.data ^= 1 << WINDING;
      }
    }
    get blendMode() {
      return this._blendMode;
    }
    set blendMode(blendMode) {
      this.blend = blendMode !== "none";
      this._blendMode = blendMode;
      this._blendModeId = blendModeIds[blendMode] || 0;
    }
    get polygonOffset() {
      return this._polygonOffset;
    }
    set polygonOffset(polygonOffset) {
      this.offsets = !!polygonOffset;
      this._polygonOffset = polygonOffset;
    }
    toString() {
      return `[pixi.js/core:State blendMode=${this.blendMode} clockwiseFrontFace=${this.clockwiseFrontFace} culling=${this.culling} depthMask=${this.depthMask} polygonOffset=${this.polygonOffset}]`;
    }
    static for2d() {
      let state = new State();
      state.depthTest = false;
      state.depthMask = false;
      state.blend = true;
      return state;
    }
  };
  State.default2d = State.for2d();
  StateExport = State;
});
