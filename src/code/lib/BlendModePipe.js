var BLEND_MODE_FILTERS;
var BlendModePipe;
var initBlendModePipe = __esm(() => {
  "use strict";

  initExtensions();
  initFilterEffect();
  initRenderGroup();
  initWarn();
  BLEND_MODE_FILTERS = {};
  extensions.handle(
    ExtensionType.BlendMode,
    (i) => {
      if (!i.name) throw new Error("BlendMode extension must have a name property");
      BLEND_MODE_FILTERS[i.name] = i.ref;
    },
    (i) => {
      delete BLEND_MODE_FILTERS[i.name];
    },
  );
  BlendModePipe = class {
    static {
      __name(this, "BlendModePipe");
    }
    constructor(renderer) {
      this._blendModeStack = [];
      this._isAdvanced = false;
      this._filterHash = Object.create(null);
      this._renderer = renderer;
      this._renderer.runners.prerender.add(this);
    }
    prerender() {
      this._activeBlendMode = "normal";
      this._isAdvanced = false;
    }
    pushBlendMode(e, t, r) {
      this._blendModeStack.push(t);
      this.setBlendMode(e, t, r);
    }
    popBlendMode(e) {
      this._blendModeStack.pop();
      let t = this._blendModeStack[this._activeBlendMode.length - 1] ?? "normal";
      this.setBlendMode(null, t, e);
    }
    setBlendMode(e, activeBlendMode, r) {
      let a = e instanceof RenderGroup;
      if (this._activeBlendMode === activeBlendMode) {
        if (this._isAdvanced && e && !a) {
          this._renderableList?.push(e);
        }
        return;
      }
      if (this._isAdvanced) {
        this._endAdvancedBlendMode(r);
      }
      this._activeBlendMode = activeBlendMode;
      if (e) {
        this._isAdvanced = !!BLEND_MODE_FILTERS[activeBlendMode];
        if (this._isAdvanced) {
          this._beginAdvancedBlendMode(e, r);
        }
      }
    }
    _beginAdvancedBlendMode(e, t) {
      this._renderer.renderPipes.batch.break(t);
      let activeBlendMode = this._activeBlendMode;
      if (!BLEND_MODE_FILTERS[activeBlendMode]) {
        warn(
          `Unable to assign BlendMode: '${activeBlendMode}'. You may want to include: import 'pixi.js/advanced-blend-modes'`,
        );
        return;
      }
      let a = this._ensureFilterEffect(activeBlendMode);
      let s = e instanceof RenderGroup;
      let o = {
        renderPipeId: "filter",
        action: "pushFilter",
        filterEffect: a,
        renderables: s ? null : [e],
        container: s ? e.root : null,
        canBundle: false,
      };
      this._renderableList = o.renderables;
      t.add(o);
    }
    _ensureFilterEffect(e) {
      let t = this._filterHash[e];
      if (!t) {
        t = this._filterHash[e] = new FilterEffect();
        t.filters = [new BLEND_MODE_FILTERS[e]()];
      }
      return t;
    }
    _endAdvancedBlendMode(e) {
      this._isAdvanced = false;
      this._renderableList = null;
      this._renderer.renderPipes.batch.break(e);
      e.add({ renderPipeId: "filter", action: "popFilter", canBundle: false });
    }
    buildStart() {
      this._isAdvanced = false;
    }
    buildEnd(e) {
      if (this._isAdvanced) {
        this._endAdvancedBlendMode(e);
      }
    }
    destroy() {
      this._renderer = null;
      this._renderableList = null;
      for (let e in this._filterHash) this._filterHash[e].destroy();
      this._filterHash = null;
    }
  };
  BlendModePipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "blendMode",
  };
});
