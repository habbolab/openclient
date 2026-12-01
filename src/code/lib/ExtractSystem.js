var imageTypes;
var ExtractSystem;
var ExtractSystemExport;
var initExtractSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initContainer();
  initTexture();
  imageTypes = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };
  ExtractSystem = class ExtractSystem {
    static {
      __name(this, "_ExtractSystem");
    }
    constructor(e) {
      this._renderer = e;
    }
    _normalizeOptions(e, t = {}) {
      return e instanceof Container || e instanceof Texture ? { target: e, ...t } : { ...t, ...e };
    }
    async image(e) {
      let t = DOMAdapter.get().createImage();
      t.src = await this.base64(e);
      return t;
    }
    async base64(e) {
      e = this._normalizeOptions(e, ExtractSystem.defaultImageOptions);
      let { format: t, quality: r } = e;
      let a = this.canvas(e);
      if (a.toBlob !== void 0)
        return new Promise((s, o) => {
          a.toBlob(
            (d) => {
              if (!d) {
                o(new Error("ICanvas.toBlob failed!"));
                return;
              }
              let c = new FileReader();
              c.onload = () => s(c.result);
              c.onerror = o;
              c.readAsDataURL(d);
            },
            imageTypes[t],
            r,
          );
        });
      if (a.toDataURL !== void 0) return a.toDataURL(imageTypes[t], r);
      if (a.convertToBlob !== void 0) {
        let s = await a.convertToBlob({ type: imageTypes[t], quality: r });
        return new Promise((o, d) => {
          let c = new FileReader();
          c.onload = () => o(c.result);
          c.onerror = d;
          c.readAsDataURL(s);
        });
      }
      throw new Error(
        "Extract.base64() requires ICanvas.toDataURL, ICanvas.toBlob, or ICanvas.convertToBlob to be implemented",
      );
    }
    canvas(e) {
      e = this._normalizeOptions(e);
      let t = e.target;
      let r = this._renderer;
      if (t instanceof Texture) return r.texture.generateCanvas(t);
      let a = r.textureGenerator.generateTexture(e);
      let s = r.texture.generateCanvas(a);
      a.destroy(true);
      return s;
    }
    pixels(e) {
      e = this._normalizeOptions(e);
      let t = e.target;
      let r = this._renderer;
      let a = t instanceof Texture ? t : r.textureGenerator.generateTexture(e);
      let s = r.texture.getPixels(a);
      if (t instanceof Container) {
        a.destroy(true);
      }
      return s;
    }
    texture(e) {
      e = this._normalizeOptions(e);
      return e.target instanceof Texture ? e.target : this._renderer.textureGenerator.generateTexture(e);
    }
    download(e) {
      e = this._normalizeOptions(e);
      let t = this.canvas(e);
      let r = document.createElement("a");
      r.download = e.filename ?? "image.png";
      r.href = t.toDataURL("image/png");
      document.body.appendChild(r);
      r.click();
      document.body.removeChild(r);
    }
    log(e) {
      let t = e.width ?? 200;
      e = this._normalizeOptions(e);
      let a = this.canvas(e).toDataURL();
      let s = [
        "font-size: 1px;",
        `padding: ${t}px 300px;`,
        `background: url(${a}) no-repeat;`,
        "background-size: contain;",
      ].join(" ");
    }
    destroy() {
      this._renderer = null;
    }
  };
  ExtractSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "extract",
  };
  ExtractSystem.defaultImageOptions = { format: "png", quality: 1 };
  ExtractSystemExport = ExtractSystem;
});
