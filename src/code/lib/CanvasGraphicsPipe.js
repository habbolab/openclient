var CanvasGraphicsPipe;
var initCanvasGraphicsPipe = __esm(() => {
  "use strict";

  initExtensions();
  initState();
  initGCManagedHash();
  CanvasGraphicsPipe = class {
    static {
      __name(this, "CanvasGraphicsPipe");
    }
    constructor(e, t) {
      this.state = StateExport.for2d();
      this.renderer = e;
      this._adaptor = t;
      this.renderer.runners.contextChange.add(this);
      this._managedGraphics = new GCManagedHash({ renderer: e, type: "renderable", priority: -1, name: "graphics" });
    }
    contextChange() {
      this._adaptor.contextChange(this.renderer);
    }
    validateRenderable(e) {
      return false;
    }
    addRenderable(e, t) {
      this._managedGraphics.add(e);
      this.renderer.renderPipes.batch.break(t);
      t.add(e);
    }
    updateRenderable(e) {}
    execute(e) {
      if (e.isRenderable) {
        this._adaptor.execute(this, e);
      }
    }
    destroy() {
      this._managedGraphics.destroy();
      this.renderer = null;
      this._adaptor.destroy();
      this._adaptor = null;
    }
  };
  CanvasGraphicsPipe.extension = { type: [ExtensionType.CanvasPipes], name: "graphics" };
});
