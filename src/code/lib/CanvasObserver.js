var CanvasObserver;
var initCanvasObserver = __esm(() => {
  "use strict";

  initUpdatePriority();
  initTicker();
  CanvasObserver = class {
    static {
      __name(this, "CanvasObserver");
    }
    constructor(options) {
      this._lastTransform = "";
      this._observer = null;
      this._tickerAttached = false;
      this.updateTranslation = () => {
        if (!this._canvas) return;
        let boundingClientRect = this._canvas.getBoundingClientRect();
        let width = this._canvas.width;
        let height = this._canvas.height;
        let scaleX = (boundingClientRect.width / width) * this._renderer.resolution;
        let scaleY = (boundingClientRect.height / height) * this._renderer.resolution;
        let left = boundingClientRect.left;
        let top = boundingClientRect.top;
        let transform = `translate(${left}px, ${top}px) scale(${scaleX}, ${scaleY})`;
        if (transform !== this._lastTransform) {
          this._domElement.style.transform = transform;
          this._lastTransform = transform;
        }
      };
      this._domElement = options.domElement;
      this._renderer = options.renderer;
      let canvas = this._renderer.canvas;
      if (!(globalThis.OffscreenCanvas && canvas instanceof OffscreenCanvas)) {
        if (typeof canvas.getBoundingClientRect == "function") {
          this._canvas = canvas;
          this._attachObserver();
        }
      }
    }
    get canvas() {
      return this._canvas;
    }
    ensureAttached() {
      if (!this._domElement.parentNode && this._canvas?.parentNode) {
        this._canvas.parentNode.appendChild(this._domElement);
        this.updateTranslation();
      }
    }
    _attachObserver() {
      if ("ResizeObserver" in globalThis) {
        if (this._observer) {
          this._observer.disconnect();
          this._observer = null;
        }
        this._observer = new ResizeObserver((entries) => {
          for (let entry of entries) {
            if (entry.target !== this._canvas) continue;
            let width = this.canvas.width;
            let height = this.canvas.height;
            let scaleX = (entry.contentRect.width / width) * this._renderer.resolution;
            let scaleY = (entry.contentRect.height / height) * this._renderer.resolution;
            if (this._lastScaleX !== scaleX || this._lastScaleY !== scaleY) {
              this.updateTranslation();
              this._lastScaleX = scaleX;
              this._lastScaleY = scaleY;
            }
          }
        });
        this._observer.observe(this._canvas);
      } else {
        if (!this._tickerAttached) {
          TickerExport.shared.add(this.updateTranslation, this, UpdatePriority.HIGH);
          this._tickerAttached = true;
        }
      }
    }
    destroy() {
      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      } else {
        if (this._tickerAttached) {
          TickerExport.shared.remove(this.updateTranslation, this);
        }
      }
      this._domElement = null;
      this._renderer = null;
      this._canvas = null;
      this._tickerAttached = false;
      this._lastTransform = "";
      this._lastScaleX = null;
      this._lastScaleY = null;
    }
  };
});
