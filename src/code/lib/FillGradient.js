function addColorStops(gradient, colorStops) {
  for (let i = 0; i < colorStops.length; i++) {
    let colorStop = colorStops[i];
    gradient.addColorStop(colorStop.offset, colorStop.color);
  }
}
function getCanvas(width, height) {
  let canvas = DOMAdapter.get().createCanvas(width, height);
  let context = canvas.getContext("2d");
  return { canvas, context };
}
function ensureGradientOptions(args) {
  let options = args[0] ?? {};
  if (typeof options == "number" || args[1]) {
    deprecation("8.5.2", "use options object instead");
    options = {
      type: "linear",
      start: { x: args[0], y: args[1] },
      end: { x: args[2], y: args[3] },
      textureSpace: args[4],
      textureSize: args[5] ?? PixiFillGradient.defaultLinearOptions.textureSize,
    };
  }
  return options;
}
var emptyColorStops;
var FillGradient;
var PixiFillGradient;
var initFillGradient = __esm(() => {
  "use strict";

  initColor();
  initDOMAdapter();
  initMatrix();
  initImageSource();
  initTexture();
  initUid();
  initDeprecation();
  initDefinedProps();
  emptyColorStops = [
    { offset: 0, color: "white" },
    { offset: 1, color: "black" },
  ];
  FillGradient = class FillGradient {
    static {
      __name(this, "_FillGradient");
    }
    constructor(...args) {
      this.uid = uid("fillGradient");
      this._tick = 0;
      this.type = "linear";
      this.colorStops = [];
      let options = ensureGradientOptions(args);
      options = {
        ...(options.type === "radial" ? FillGradient.defaultRadialOptions : FillGradient.defaultLinearOptions),
        ...definedProps(options),
      };
      this._textureSize = options.textureSize;
      this._wrapMode = options.wrapMode;
      if (options.type === "radial") {
        this.center = options.center;
        this.outerCenter = options.outerCenter ?? this.center;
        this.innerRadius = options.innerRadius;
        this.outerRadius = options.outerRadius;
        this.scale = options.scale;
        this.rotation = options.rotation;
      } else {
        this.start = options.start;
        this.end = options.end;
      }
      this.textureSpace = options.textureSpace;
      this.type = options.type;
      options.colorStops.forEach((colorStop) => {
        this.addColorStop(colorStop.offset, colorStop.color);
      });
    }
    addColorStop(offset, color) {
      this.colorStops.push({ offset, color: ColorClass.shared.setValue(color).toHexa() });
      return this;
    }
    buildLinearGradient() {
      if (this.texture) return;
      let { x: startX, y: startY } = this.start;
      let { x: endX, y: endY } = this.end;
      let deltaX = endX - startX;
      let deltaY = endY - startY;
      let isReversed = deltaX < 0 || deltaY < 0;
      if (this._wrapMode === "clamp-to-edge") {
        if (deltaX < 0) {
          let previousStartX = startX;
          startX = endX;
          endX = previousStartX;
          deltaX *= -1;
        }
        if (deltaY < 0) {
          let previousStartY = startY;
          startY = endY;
          endY = previousStartY;
          deltaY *= -1;
        }
      }
      let colorStops = this.colorStops.length ? this.colorStops : emptyColorStops;
      let textureSize = this._textureSize;
      let { canvas, context } = getCanvas(textureSize, 1);
      let gradient = isReversed
        ? context.createLinearGradient(this._textureSize, 0, 0, 0)
        : context.createLinearGradient(0, 0, this._textureSize, 0);
      addColorStops(gradient, colorStops);
      context.fillStyle = gradient;
      context.fillRect(0, 0, textureSize, 1);
      this.texture = new Texture({ source: new ImageSource({ resource: canvas, addressMode: this._wrapMode }) });
      let length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      let angle = Math.atan2(deltaY, deltaX);
      let matrix = new Matrix();
      matrix.scale(length / textureSize, 1);
      matrix.rotate(angle);
      matrix.translate(startX, startY);
      if (this.textureSpace === "local") {
        matrix.scale(textureSize, textureSize);
      }
      this.transform = matrix;
    }
    buildGradient() {
      if (!this.texture) {
        this._tick++;
      }
      if (this.type === "linear") {
        this.buildLinearGradient();
      } else {
        this.buildRadialGradient();
      }
    }
    buildRadialGradient() {
      if (this.texture) return;
      let colorStops = this.colorStops.length ? this.colorStops : emptyColorStops;
      let textureSize = this._textureSize;
      let { canvas, context } = getCanvas(textureSize, textureSize);
      let { x: center, y: centerY } = this.center;
      let { x: outerCenter, y: outerCenterY } = this.outerCenter;
      let innerRadius = this.innerRadius;
      let outerRadius = this.outerRadius;
      let outerLeft = outerCenter - outerRadius;
      let outerTop = outerCenterY - outerRadius;
      let textureScale = textureSize / (outerRadius * 2);
      let scaledCenterX = (center - outerLeft) * textureScale;
      let scaledCenterY = (centerY - outerTop) * textureScale;
      let radialGradient = context.createRadialGradient(
        scaledCenterX,
        scaledCenterY,
        innerRadius * textureScale,
        (outerCenter - outerLeft) * textureScale,
        (outerCenterY - outerTop) * textureScale,
        outerRadius * textureScale,
      );
      addColorStops(radialGradient, colorStops);
      context.fillStyle = colorStops[colorStops.length - 1].color;
      context.fillRect(0, 0, textureSize, textureSize);
      context.fillStyle = radialGradient;
      context.translate(scaledCenterX, scaledCenterY);
      context.rotate(this.rotation);
      context.scale(1, this.scale);
      context.translate(-scaledCenterX, -scaledCenterY);
      context.fillRect(0, 0, textureSize, textureSize);
      this.texture = new Texture({ source: new ImageSource({ resource: canvas, addressMode: this._wrapMode }) });
      let matrix = new Matrix();
      if (this.textureSpace === "local") {
        matrix.scale(2 * outerRadius, 2 * outerRadius);
      } else {
        matrix.scale(1 / textureScale, 1 / textureScale);
      }
      matrix.translate(outerLeft, outerTop);
      this.transform = matrix;
    }
    destroy() {
      this.texture?.destroy(true);
      this.texture = null;
      this.transform = null;
      this.colorStops = [];
      this.start = null;
      this.end = null;
      this.center = null;
      this.outerCenter = null;
    }
    get styleKey() {
      return `fill-gradient-${this.uid}-${this._tick}`;
    }
  };
  FillGradient.defaultLinearOptions = {
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
    colorStops: [],
    textureSpace: "local",
    type: "linear",
    textureSize: 256,
    wrapMode: "clamp-to-edge",
  };
  FillGradient.defaultRadialOptions = {
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerRadius: 0.5,
    colorStops: [],
    scale: 1,
    rotation: 0,
    textureSpace: "local",
    type: "radial",
    textureSize: 256,
    wrapMode: "clamp-to-edge",
  };
  PixiFillGradient = FillGradient;
  __name(addColorStops, "addColorStops");
  __name(getCanvas, "getCanvas");
  __name(ensureGradientOptions, "ensureGradientOptions");
});
