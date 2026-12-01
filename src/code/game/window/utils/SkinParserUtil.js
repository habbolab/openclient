var SkinParserUtil = class SkinParserUtil {
  static {
    __name(this, "SkinParserUtil");
  }
  static RENDERER_TYPE_SKIN = "skin";
  static RENDERER_TYPE_BITMAP = "bitmap";
  static RENDERER_TYPE_FILL = "fill";
  static RENDERER_TYPE_GRADIENT = "gradient";
  static RENDERER_TYPE_TEXT = "text";
  static RENDERER_TYPE_LABEL = "label";
  static RENDERER_TYPE_SHAPE = "shape";
  static RENDERER_TYPE_BITMAP_FILL = "bitmap_fill";
  static RENDERER_TYPE_STROKE = "stroke";
  static RENDERER_TYPE_UNKNOWN = "unknown";
  static RENDERER_TYPE_NULL = "null";
  static parse(e, t, r) {
    let a = {};
    let s = {};
    TypeCodeTable.fillTables(a, s);
    let o = new Map();
    let d = new Map();
    StateCodeTable.fillTables(o, d);
    let c = {
      [SkinParserUtil.RENDERER_TYPE_SKIN]: BitmapSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_BITMAP]: BitmapDataRenderer,
      [SkinParserUtil.RENDERER_TYPE_FILL]: FillSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_GRADIENT]: GradientSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_TEXT]: TextSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_LABEL]: LabelRenderer,
      [SkinParserUtil.RENDERER_TYPE_SHAPE]: ShapeSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_BITMAP_FILL]: BitmapFillSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_STROKE]: StrokeSkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_UNKNOWN]: SkinRenderer,
      [SkinParserUtil.RENDERER_TYPE_NULL]: NullSkinRenderer,
    };
    if (e == null) return;
    let f = e.child("window").toArray();
    for (let l of f) {
      if (typeof l == "string") continue;
      let b = l;
      let _ = String(b.attribute("type"));
      let u = String(b.attribute("intent"));
      let p = Number.parseInt(String(b.attribute("style")), 10) || 0;
      let m = String(b.attribute("asset"));
      let v = String(b.attribute("layout"));
      let w = String(b.attribute("window_layout"));
      let I = String(b.attribute("renderer"));
      let C = b.child("states");
      let E = c[I];
      let R = null;
      if (E != null) {
        R = new E(v);
        let G = t.getAssetByName(m);
        if (G != null) {
          R.parse(G, C, t);
        }
      }
      let k = new DefaultAttStruct();
      k.threshold = b.attribute("treshold").length() > 0 ? Number(b.attribute("treshold")) : 10;
      k.background = b.attribute("background").length() > 0 ? String(b.attribute("background")) === "true" : false;
      k.blend = b.attribute("blend").length() > 0 ? Number(b.attribute("blend")) : 1;
      k.color = b.attribute("color").length() > 0 ? Number(b.attribute("color")) : 16777215;
      k.width_min = b.attribute("width_min").length() > 0 ? Number(b.attribute("width_min")) : Number.MIN_SAFE_INTEGER;
      k.width_max = b.attribute("width_max").length() > 0 ? Number(b.attribute("width_max")) : Number.MAX_SAFE_INTEGER;
      k.height_min =
        b.attribute("height_min").length() > 0 ? Number(b.attribute("height_min")) : Number.MIN_SAFE_INTEGER;
      k.height_max =
        b.attribute("height_max").length() > 0 ? Number(b.attribute("height_max")) : Number.MAX_SAFE_INTEGER;
      let S = null;
      if (w.length > 0) {
        let G = t.getAssetByName(w);
        if (G != null) {
          S = G.content;
        }
      }
      r.addSkinRenderer(a[_], p, u, R, S, k);
    }
  }
};
