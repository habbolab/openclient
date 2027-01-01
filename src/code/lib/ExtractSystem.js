function assertReadable(texture, destroyOnFail = false) {
  let format = texture.source.format;
  if (!(!format.endsWith("float") && !isIntegerFormat(format) && !format.startsWith("depth") && format !== "stencil8"))
    throw (
      destroyOnFail && texture.destroy(true),
      new Error(
        `[ExtractSystem] can't read ${format} textures: extract reads 8-bit color only. Extract a Mesh whose shader reads the texture and outputs color instead.`,
      )
    );
}
var ExtractSystem;
var ExtractSystem_;
var ExtractSystemExport;
var initExtractSystem = __esm(() => {
  "use strict";

  initDOMAdapter();
  initExtensions();
  initContainer();
  initTexture();
  initIsIntegerFormat();
  __name(assertReadable, "assertReadable");
  ExtractSystem = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };
  ExtractSystem_ = class ExtractSystem_ {
    static {
      __name(this, "_ExtractSystem");
    }
    constructor(renderer) {
      this._renderer = renderer;
    }
    _normalizeOptions(target, options = {}) {
      return target instanceof Container || target instanceof Texture
        ? { target, ...options }
        : { ...options, ...target };
    }
    async image(options) {
      let image = DOMAdapter.get().createImage();
      image.src = await this.base64(options);
      return image;
    }
    async base64(options) {
      options = this._normalizeOptions(options, ExtractSystem_.defaultImageOptions);
      let { format, quality } = options;
      let canvas = this.canvas(options);
      if (canvas.toBlob !== void 0)
        return new Promise((resolvePromise, rejectPromise) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                rejectPromise(new Error("ICanvas.toBlob failed!"));
                return;
              }
              let fileReader = new FileReader();
              fileReader.onload = () => resolvePromise(fileReader.result);
              fileReader.onerror = rejectPromise;
              fileReader.readAsDataURL(blob);
            },
            ExtractSystem[format],
            quality,
          );
        });
      if (canvas.toDataURL !== void 0) return canvas.toDataURL(ExtractSystem[format], quality);
      if (canvas.convertToBlob !== void 0) {
        let blob = await canvas.convertToBlob({ type: ExtractSystem[format], quality });
        return new Promise((unused, unused2) => {
          let fileReader = new FileReader();
          fileReader.onload = () => resolve(fileReader.result);
          fileReader.onerror = reject;
          fileReader.readAsDataURL(blob);
        });
      }
      throw new Error(
        "Extract.base64() requires ICanvas.toDataURL, ICanvas.toBlob, or ICanvas.convertToBlob to be implemented",
      );
    }
    canvas(options) {
      options = this._normalizeOptions(options);
      let target = options.target;
      let renderer = this._renderer;
      if (target instanceof Texture) {
        assertReadable(target);
        return renderer.texture.generateCanvas(target);
      }
      let texture = renderer.textureGenerator.generateTexture(options);
      assertReadable(texture, true);
      let canvas = renderer.texture.generateCanvas(texture);
      texture.destroy(true);
      return canvas;
    }
    pixels(options) {
      options = this._normalizeOptions(options);
      let target = options.target;
      let renderer = this._renderer;
      let texture = target instanceof Texture ? target : renderer.textureGenerator.generateTexture(options);
      assertReadable(texture, !(target instanceof Texture));
      let pixels = renderer.texture.getPixels(texture);
      if (target instanceof Container) {
        texture.destroy(true);
      }
      return pixels;
    }
    texture(options) {
      options = this._normalizeOptions(options);
      return options.target instanceof Texture
        ? options.target
        : this._renderer.textureGenerator.generateTexture(options);
    }
    download(options) {
      options = this._normalizeOptions(options);
      let canvas = this.canvas(options);
      let element = document.createElement("a");
      element.download = options.filename ?? "image.png";
      element.href = canvas.toDataURL("image/png");
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
    log(options) {
      let width = options.width ?? 200;
      options = this._normalizeOptions(options);
      let dataUrl = this.canvas(options).toDataURL();
      let style = [
        "font-size: 1px;",
        `padding: ${width}px 300px;`,
        `background: url(${dataUrl}) no-repeat;`,
        "background-size: contain;",
      ].join(" ");
    }
    destroy() {
      this._renderer = null;
    }
  };
  ExtractSystem_.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "extract",
  };
  ExtractSystem_.defaultImageOptions = { format: "png", quality: 1 };
  ExtractSystemExport = ExtractSystem_;
});
