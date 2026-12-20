var CanvasObserver;
var initCanvasObserver = __esm(() => {
  "use strict";

  initUpdatePriority();
  initTicker();
  CanvasObserver = class {
    static {
      __name(this, "CanvasObserver");
    }
    constructor(e) {
      this._lastTransform = "";
      this._observer = null;
      this._tickerAttached = false;
      this.updateTranslation = () => {
        if (!this._canvas) return;
        let boundingClientRect = this._canvas.getBoundingClientRect();
        let width = this._canvas.width;
        let height = this._canvas.height;
        let s = (boundingClientRect.width / width) * this._renderer.resolution;
        let o = (boundingClientRect.height / height) * this._renderer.resolution;
        let left = boundingClientRect.left;
        let top = boundingClientRect.top;
        let f = `translate(${left}px, ${top}px) scale(${s}, ${o})`;
        if (f !== this._lastTransform) {
          this._domElement.style.transform = f;
          this._lastTransform = f;
        }
      };
      this._domElement = e.domElement;
      this._renderer = e.renderer;
      !(globalThis.OffscreenCanvas && this._renderer.canvas instanceof OffscreenCanvas) &&
        ((this._canvas = this._renderer.canvas), this._attachObserver());
    }
    get canvas() {
      return this._canvas;
    }
    ensureAttached() {
      if (!this._domElement.parentNode && this._canvas.parentNode) {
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
        this._observer = new ResizeObserver((e) => {
          for (let t of e) {
            if (t.target !== this._canvas) continue;
            let width = this.canvas.width;
            let height = this.canvas.height;
            let s = (t.contentRect.width / width) * this._renderer.resolution;
            let o = (t.contentRect.height / height) * this._renderer.resolution;
            if (this._lastScaleX !== s || this._lastScaleY !== o) {
              this.updateTranslation();
              this._lastScaleX = s;
              this._lastScaleY = o;
            }
          }
        });
        this._observer.observe(this._canvas);
      } else {
        if (!this._tickerAttached) {
          TickerExport.shared.add(this.updateTranslation, this, UpdatePriority.HIGH);
        }
      }
    }
    destroy() {
      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      } else {
        if (this._tickerAttached) {
          TickerExport.shared.remove(this.updateTranslation);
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
