function addColorStops(i, e) {
  for (let t = 0; t < e.length; t++) {
    let r = e[t];
    i.addColorStop(r.offset, r.color);
  }
}
function getCanvas(i, e) {
  let canvas = DOMAdapter.get().createCanvas(i, e);
  let context = canvas.getContext("2d");
  return { canvas, context };
}
function ensureGradientOptions(i) {
  let e = i[0] ?? {};
  if (typeof e == "number" || i[1]) {
    deprecation("8.5.2", "use options object instead");
    e = {
      type: "linear",
      start: { x: i[0], y: i[1] },
      end: { x: i[2], y: i[3] },
      textureSpace: i[4],
      textureSize: i[5] ?? PixiFillGradient.defaultLinearOptions.textureSize,
    };
  }
  return e;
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
    constructor(...e) {
      this.uid = uid("fillGradient");
      this._tick = 0;
      this.type = "linear";
      this.colorStops = [];
      let t = ensureGradientOptions(e);
      t = {
        ...(t.type === "radial" ? FillGradient.defaultRadialOptions : FillGradient.defaultLinearOptions),
        ...definedProps(t),
      };
      this._textureSize = t.textureSize;
      this._wrapMode = t.wrapMode;
      if (t.type === "radial") {
        this.center = t.center;
        this.outerCenter = t.outerCenter ?? this.center;
        this.innerRadius = t.innerRadius;
        this.outerRadius = t.outerRadius;
        this.scale = t.scale;
        this.rotation = t.rotation;
      } else {
        this.start = t.start;
        this.end = t.end;
      }
      this.textureSpace = t.textureSpace;
      this.type = t.type;
      t.colorStops.forEach((a) => {
        this.addColorStop(a.offset, a.color);
      });
    }
    addColorStop(offset, t) {
      this.colorStops.push({ offset, color: ___a.shared.setValue(t).toHexa() });
      return this;
    }
    buildLinearGradient() {
      if (this.texture) return;
      let { x: e, y: t } = this.start;
      let { x: r, y: a } = this.end;
      let s = r - e;
      let o = a - t;
      let d = s < 0 || o < 0;
      if (this._wrapMode === "clamp-to-edge") {
        if (s < 0) {
          let v = e;
          e = r;
          r = v;
          s *= -1;
        }
        if (o < 0) {
          let v = t;
          t = a;
          a = v;
          o *= -1;
        }
      }
      let c = this.colorStops.length ? this.colorStops : emptyColorStops;
      let textureSize = this._textureSize;
      let { canvas, context: canvas2 } = getCanvas(textureSize, 1);
      let _ = d
        ? canvas2.createLinearGradient(this._textureSize, 0, 0, 0)
        : canvas2.createLinearGradient(0, 0, this._textureSize, 0);
      addColorStops(_, c);
      canvas2.fillStyle = _;
      canvas2.fillRect(0, 0, textureSize, 1);
      this.texture = new Texture({ source: new ImageSource({ resource: canvas, addressMode: this._wrapMode }) });
      let u = Math.sqrt(s * s + o * o);
      let p = Math.atan2(o, s);
      let matrix = new Matrix();
      matrix.scale(u / textureSize, 1);
      matrix.rotate(p);
      matrix.translate(e, t);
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
      let e = this.colorStops.length ? this.colorStops : emptyColorStops;
      let textureSize = this._textureSize;
      let { canvas, context: canvas2 } = getCanvas(textureSize, textureSize);
      let { x: center, y: center2 } = this.center;
      let { x: outerCenter, y: outerCenter2 } = this.outerCenter;
      let innerRadius = this.innerRadius;
      let outerRadius = this.outerRadius;
      let b = outerCenter - outerRadius;
      let _ = outerCenter2 - outerRadius;
      let u = textureSize / (outerRadius * 2);
      let p = (center - b) * u;
      let m = (center2 - _) * u;
      let radialGradient = canvas2.createRadialGradient(
        p,
        m,
        innerRadius * u,
        (outerCenter - b) * u,
        (outerCenter2 - _) * u,
        outerRadius * u,
      );
      addColorStops(radialGradient, e);
      canvas2.fillStyle = e[e.length - 1].color;
      canvas2.fillRect(0, 0, textureSize, textureSize);
      canvas2.fillStyle = radialGradient;
      canvas2.translate(p, m);
      canvas2.rotate(this.rotation);
      canvas2.scale(1, this.scale);
      canvas2.translate(-p, -m);
      canvas2.fillRect(0, 0, textureSize, textureSize);
      this.texture = new Texture({ source: new ImageSource({ resource: canvas, addressMode: this._wrapMode }) });
      let matrix = new Matrix();
      if (this.textureSpace === "local") {
        matrix.scale(2 * outerRadius, 2 * outerRadius);
      } else {
        matrix.scale(1 / u, 1 / u);
      }
      matrix.translate(b, _);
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
