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
    (extension) => {
      if (!extension.name) throw new Error("BlendMode extension must have a name property");
      BLEND_MODE_FILTERS[extension.name] = extension.ref;
    },
    (extension) => {
      delete BLEND_MODE_FILTERS[extension.name];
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
    pushBlendMode(renderable, blendMode, instructionSet) {
      this._blendModeStack.push(blendMode);
      this.setBlendMode(renderable, blendMode, instructionSet);
    }
    popBlendMode(instructionSet) {
      this._blendModeStack.pop();
      let blendMode = this._blendModeStack[this._activeBlendMode.length - 1] ?? "normal";
      this.setBlendMode(null, blendMode, instructionSet);
    }
    setBlendMode(renderable, activeBlendMode, instructionSet) {
      let isRenderGroup = renderable instanceof RenderGroup;
      if (this._activeBlendMode === activeBlendMode) {
        if (this._isAdvanced && renderable && !isRenderGroup) {
          this._renderableList?.push(renderable);
        }
        return;
      }
      if (this._isAdvanced) {
        this._endAdvancedBlendMode(instructionSet);
      }
      this._activeBlendMode = activeBlendMode;
      if (renderable) {
        this._isAdvanced = !!BLEND_MODE_FILTERS[activeBlendMode];
        if (this._isAdvanced) {
          this._beginAdvancedBlendMode(renderable, instructionSet);
        }
      }
    }
    _beginAdvancedBlendMode(renderable, instructionSet) {
      this._renderer.renderPipes.batch.break(instructionSet);
      let activeBlendMode = this._activeBlendMode;
      if (!BLEND_MODE_FILTERS[activeBlendMode]) {
        warn(
          `Unable to assign BlendMode: '${activeBlendMode}'. You may want to include: import 'pixi.js/advanced-blend-modes'`,
        );
        return;
      }
      let filterEffect = this._ensureFilterEffect(activeBlendMode);
      let isRenderGroup = renderable instanceof RenderGroup;
      let instruction = {
        renderPipeId: "filter",
        action: "pushFilter",
        filterEffect,
        renderables: isRenderGroup ? null : [renderable],
        container: isRenderGroup ? renderable.root : null,
        canBundle: false,
      };
      this._renderableList = instruction.renderables;
      instructionSet.add(instruction);
    }
    _ensureFilterEffect(blendMode) {
      let filterEffect = this._filterHash[blendMode];
      if (!filterEffect) {
        filterEffect = this._filterHash[blendMode] = new FilterEffect();
        filterEffect.filters = [new BLEND_MODE_FILTERS[blendMode]()];
      }
      return filterEffect;
    }
    _endAdvancedBlendMode(instructionSet) {
      this._isAdvanced = false;
      this._renderableList = null;
      this._renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add({ renderPipeId: "filter", action: "popFilter", canBundle: false });
    }
    buildStart() {
      this._isAdvanced = false;
    }
    buildEnd(instructionSet) {
      if (this._isAdvanced) {
        this._endAdvancedBlendMode(instructionSet);
      }
    }
    destroy() {
      this._renderer = null;
      this._renderableList = null;
      for (let blendMode in this._filterHash) this._filterHash[blendMode].destroy();
      this._filterHash = null;
    }
  };
  BlendModePipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "blendMode",
  };
});
