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
      this._domElement = null;
      this._canvasObserver = null;
      this._renderer = renderer;
      this._renderer.runners.postrender.add(this);
    }
    get domElement() {
      if (!this._domElement) {
        this._domElement = document.createElement("div");
        this._domElement.style.position = "absolute";
        this._domElement.style.top = "0";
        this._domElement.style.left = "0";
        this._domElement.style.pointerEvents = "none";
        this._domElement.style.zIndex = "1000";
      }
      return this._domElement;
    }
    addRenderable(attachedDomElement, instructionSet) {
      if (!this._attachedDomElements.includes(attachedDomElement)) {
        this._attachedDomElements.push(attachedDomElement);
      }
    }
    updateRenderable(renderable) {}
    validateRenderable(renderable) {
      return true;
    }
    postrender() {
      let attachedDomElements = this._attachedDomElements;
      if (attachedDomElements.length === 0) {
        this._domElement?.remove();
        return;
      }
      let domElement = this.domElement;
      this._canvasObserver ?? (this._canvasObserver = new CanvasObserver({ domElement, renderer: this._renderer }));
      this._canvasObserver.ensureAttached();
      for (let index = 0; index < attachedDomElements.length; index++) {
        let attachedDomElement = attachedDomElements[index];
        let element = attachedDomElement.element;
        if (!attachedDomElement.parent || attachedDomElement.globalDisplayStatus < 7) {
          element?.remove();
          attachedDomElements.splice(index, 1);
          index--;
        } else {
          if (!domElement.contains(element)) {
            element.style.position = "absolute";
            element.style.pointerEvents = "auto";
            domElement.appendChild(element);
          }
          let worldTransform = attachedDomElement.worldTransform;
          let anchor = attachedDomElement._anchor;
          let originX = attachedDomElement.width * anchor.x;
          let originY = attachedDomElement.height * anchor.y;
          element.style.transformOrigin = `${originX}px ${originY}px`;
          element.style.transform = `matrix(${worldTransform.a}, ${worldTransform.b}, ${worldTransform.c}, ${worldTransform.d}, ${worldTransform.tx - originX}, ${worldTransform.ty - originY})`;
          element.style.opacity = attachedDomElement.groupAlpha.toString();
        }
      }
    }
    destroy() {
      this._renderer.runners.postrender.remove(this);
      for (let i = 0; i < this._attachedDomElements.length; i++) this._attachedDomElements[i].element?.remove();
      this._attachedDomElements.length = 0;
      this._domElement?.remove();
      this._domElement = null;
      this._canvasObserver?.destroy();
      this._canvasObserver = null;
      this._renderer = null;
    }
  };
  DOMPipe.extension = {
    type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
    name: "dom",
  };
});
