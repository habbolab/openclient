var DOMPipe;
var initDOMPipe = __esm(() => {
  "use strict";

  initExtensions();
  initCanvasObserver();
  DOMPipe = class {
    static {
      __name(this, "DOMPipe");
    }
    constructor(renderer) {
      this._attachedDomElements = [];
      this._renderer = renderer;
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
    addRenderable(attachedDomElement, t) {
      if (!this._attachedDomElements.includes(attachedDomElement)) {
        this._attachedDomElements.push(attachedDomElement);
      }
    }
    updateRenderable(e) {}
    validateRenderable(e) {
      return true;
    }
    postrender() {
      let attachedDomElements = this._attachedDomElements;
      if (attachedDomElements.length === 0) {
        this._domElement.remove();
        return;
      }
      this._canvasObserver.ensureAttached();
      for (let t = 0; t < attachedDomElements.length; t++) {
        let r = attachedDomElements[t];
        let element = r.element;
        if (!r.parent || r.globalDisplayStatus < 7) {
          element?.remove();
          attachedDomElements.splice(t, 1);
          t--;
        } else {
          if (!this._domElement.contains(element)) {
            element.style.position = "absolute";
            element.style.pointerEvents = "auto";
            this._domElement.appendChild(element);
          }
          let worldTransform = r.worldTransform;
          let anchor = r._anchor;
          let d = r.width * anchor.x;
          let c = r.height * anchor.y;
          element.style.transformOrigin = `${d}px ${c}px`;
          element.style.transform = `matrix(${worldTransform.a}, ${worldTransform.b}, ${worldTransform.c}, ${worldTransform.d}, ${worldTransform.tx - d}, ${worldTransform.ty - c})`;
          element.style.opacity = r.groupAlpha.toString();
        }
      }
    }
    destroy() {
      this._renderer.runners.postrender.remove(this);
      for (let i = 0; i < this._attachedDomElements.length; i++) this._attachedDomElements[i].element?.remove();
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
