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
    constructor(renderer) {
      this._renderer = renderer;
    }
    _normalizeOptions(e, t = {}) {
      return e instanceof Container || e instanceof Texture ? { target: e, ...t } : { ...t, ...e };
    }
    async image(e) {
      let image = DOMAdapter.get().createImage();
      image.src = await this.base64(e);
      return image;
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
              let fileReader = new FileReader();
              fileReader.onload = () => s(fileReader.result);
              fileReader.onerror = o;
              fileReader.readAsDataURL(d);
            },
            imageTypes[t],
            r,
          );
        });
      if (a.toDataURL !== void 0) return a.toDataURL(imageTypes[t], r);
      if (a.convertToBlob !== void 0) {
        let s = await a.convertToBlob({ type: imageTypes[t], quality: r });
        return new Promise((o, d) => {
          let fileReader = new FileReader();
          fileReader.onload = () => o(fileReader.result);
          fileReader.onerror = d;
          fileReader.readAsDataURL(s);
        });
      }
      throw new Error(
        "Extract.base64() requires ICanvas.toDataURL, ICanvas.toBlob, or ICanvas.convertToBlob to be implemented",
      );
    }
    canvas(e) {
      e = this._normalizeOptions(e);
      let target = e.target;
      let renderer = this._renderer;
      if (target instanceof Texture) return renderer.texture.generateCanvas(target);
      let a = renderer.textureGenerator.generateTexture(e);
      let s = renderer.texture.generateCanvas(a);
      a.destroy(true);
      return s;
    }
    pixels(e) {
      e = this._normalizeOptions(e);
      let target = e.target;
      let renderer = this._renderer;
      let a = target instanceof Texture ? target : renderer.textureGenerator.generateTexture(e);
      let pixels = renderer.texture.getPixels(a);
      if (target instanceof Container) {
        a.destroy(true);
      }
      return pixels;
    }
    texture(e) {
      e = this._normalizeOptions(e);
      return e.target instanceof Texture ? e.target : this._renderer.textureGenerator.generateTexture(e);
    }
    download(e) {
      e = this._normalizeOptions(e);
      let t = this.canvas(e);
      let element = document.createElement("a");
      element.download = e.filename ?? "image.png";
      element.href = t.toDataURL("image/png");
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
    log(e) {
      let width = e.width ?? 200;
      e = this._normalizeOptions(e);
      let a = this.canvas(e).toDataURL();
      let s = [
        "font-size: 1px;",
        `padding: ${width}px 300px;`,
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
