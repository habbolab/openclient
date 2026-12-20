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
    constructor(renderer, adaptor) {
      this.state = StateExport.for2d();
      this.renderer = renderer;
      this._adaptor = adaptor;
      this.renderer.runners.contextChange.add(this);
      this._managedGraphics = new GCManagedHash({ renderer, type: "renderable", priority: -1, name: "graphics" });
    }
    contextChange() {
      this._adaptor.contextChange(this.renderer);
    }
    validateRenderable(graphics) {
      return false;
    }
    addRenderable(graphics, instructionSet) {
      this._managedGraphics.add(graphics);
      this.renderer.renderPipes.batch.break(instructionSet);
      instructionSet.add(graphics);
    }
    updateRenderable(graphics) {}
    execute(graphics) {
      if (graphics.isRenderable) {
        this._adaptor.execute(this, graphics);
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
