var DOMPipe;
var initDOMPipe = __esm(() => {
  "use strict";

  initExtensions();
  initCanvasObserver();
  DOMPipe = class {
    static {
      __name(this, "DOMPipe");
    }
    constructor(e) {
      this._attachedDomElements = [];
      this._renderer = e;
      this._renderer.runners.postrender.add(this);
      this._renderer.runners.init.add(this);
      this._domElement = document.createElement("div");
      this._domElement.style.position = "absolute";
      this._domElement.style.top = "0";
      this._domElement.style.left = "0";
      this._domElement.style.pointerEvents = "none";
      this._domElement.style.zIndex = "1000";
    }
    init() {
      this._canvasObserver = new CanvasObserver({ domElement: this._domElement, renderer: this._renderer });
    }
    addRenderable(e, t) {
      if (!this._attachedDomElements.includes(e)) {
        this._attachedDomElements.push(e);
      }
    }
    updateRenderable(e) {}
    validateRenderable(e) {
      return true;
    }
    postrender() {
      let e = this._attachedDomElements;
      if (e.length === 0) {
        this._domElement.remove();
        return;
      }
      this._canvasObserver.ensureAttached();
      for (let t = 0; t < e.length; t++) {
        let r = e[t];
        let a = r.element;
        if (!r.parent || r.globalDisplayStatus < 7) {
          a?.remove();
          e.splice(t, 1);
          t--;
        } else {
          if (!this._domElement.contains(a)) {
            a.style.position = "absolute";
            a.style.pointerEvents = "auto";
            this._domElement.appendChild(a);
          }
          let s = r.worldTransform;
          let o = r._anchor;
          let d = r.width * o.x;
          let c = r.height * o.y;
          a.style.transformOrigin = `${d}px ${c}px`;
          a.style.transform = `matrix(${s.a}, ${s.b}, ${s.c}, ${s.d}, ${s.tx - d}, ${s.ty - c})`;
          a.style.opacity = r.groupAlpha.toString();
        }
      }
    }
    destroy() {
      this._renderer.runners.postrender.remove(this);
      for (let e = 0; e < this._attachedDomElements.length; e++) this._attachedDomElements[e].element?.remove();
      this._attachedDomElements.length = 0;
      this._domElement.remove();
      this._canvasObserver.destroy();
      this._renderer = null;
    }
  };
  DOMPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "dom",
  };
});
