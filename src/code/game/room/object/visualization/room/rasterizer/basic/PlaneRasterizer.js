var PlaneRasterizer = class PlaneRasterizer {
  static {
    __name(this, "PlaneRasterizer");
  }
  static DEFAULT_TYPE = "default";
  _assetCollection = null;
  _materials = new HabboMap();
  _textures = new HabboMap();
  _planes = new HabboMap();
  _geometries = new HabboMap();
  _data = null;
  get data() {
    return this._data;
  }
  get assetCollection() {
    return this._assetCollection;
  }
  initializeDimensions(e, t) {
    return true;
  }
  isStaticForNormal(e, t, r, a) {
    return false;
  }
  dispose() {
    for (let e of this._planes.getValues()) e.dispose();
    this._planes.dispose();
    this.resetMaterials();
    this._materials.dispose();
    this.resetTextures();
    this._textures.dispose();
    for (let e of this._geometries.getValues()) e.dispose();
    this._geometries.dispose();
    this._data = null;
    this._assetCollection = null;
  }
  clearCache() {
    for (let e of this._planes.getValues()) e.clearCache();
    for (let e of this._materials.getValues()) e.clearCache();
  }
  initialize(e) {
    this._data = e;
  }
  reinitialize() {
    this.resetTextures();
    this.resetMaterials();
    this.initializeAll();
  }
  initializeAssetCollection(e) {
    if (!(this.data == null || e == null)) {
      this._assetCollection = e;
      this.initializeAll();
    }
  }
  render(e, t, r, a, s, o, d, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    return null;
  }
  getTextureIdentifier(e, t) {
    return String(e);
  }
  getLayers(e) {
    let t = this.getPlane(e);
    if (t == null) {
      t = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    return t?.getLayers() ?? [];
  }
  getTexture(e) {
    return this._textures.getValue(e) ?? null;
  }
  getMaterial(e) {
    return this._materials.getValue(e) ?? null;
  }
  getPlane(e) {
    return this._planes.getValue(e) ?? null;
  }
  addPlane(e, t) {
    return t == null || this._planes.getValue(e) != null ? false : (this._planes.add(e, t), true);
  }
  initializePlanes() {}
  getGeometry(e, t, r) {
    let a = Math.min(90, Math.abs(t));
    let s = Math.min(90, Math.abs(r));
    let o = `${e}_${Math.round(a)}_${Math.round(s)}`;
    let d = this._geometries.getValue(o) ?? null;
    if (d == null) {
      d = new RoomGeometry(e, new Vector3d(a, s), new Vector3d(-10, 0, 0));
      this._geometries.add(o, d);
    }
    return d;
  }
  parseVisualizations(e, t) {
    if (e != null)
      for (let r of t) {
        if (!this.isXmlElement(r) || !XMLValidator.checkRequiredAttributes(r, ["size"])) continue;
        let a = this.getIntAttribute(r, "size");
        let s = this.parseNumberAttribute(r, "horizontalAngle", FloorPlane.HORIZONTAL_ANGLE_DEFAULT);
        let o = this.parseNumberAttribute(r, "verticalAngle", FloorPlane.VERTICAL_ANGLE_DEFAULT);
        let d = r.child("visualizationLayer").toArray();
        let c = e.createPlaneVisualization(a, d.length, this.getGeometry(a, s, o));
        if (c != null)
          for (let f = 0; f < d.length; f++) {
            let l = d[f];
            if (!this.isXmlElement(l)) continue;
            let b = String(l.attribute("materialId") ?? "");
            let _ = b.length > 0 ? this.getMaterial(b) : null;
            let u = this.getIntAttribute(l, "offset", PlaneVisualizationLayer.DEFAULT_OFFSET);
            let p = this.getIntAttribute(l, "color", FloorPlane.DEFAULT_COLOR);
            let v =
              String(l.attribute("align") ?? "") === "bottom"
                ? PlaneVisualizationLayer.ALIGN_BOTTOM
                : PlaneVisualizationLayer.ALIGN_TOP;
            c.setLayer(f, _, p, v, u);
          }
      }
  }
  initializeAll() {
    if (this.data != null) {
      this.initializeTexturesAndMaterials();
      this.initializePlanes();
    }
  }
  initializeTexturesAndMaterials() {
    let e = this.data?.child("textures");
    if (e != null && e.length() > 0) {
      this.parseTextures(e.toArray()[0], this.assetCollection);
    }
    let t = this.data?.child("materials");
    if (t != null && t.length() > 0) {
      this.parsePlaneMaterials(t.toArray()[0]);
    }
  }
  resetMaterials() {
    for (let e of this._materials.getValues()) e.dispose();
    this._materials.reset();
  }
  resetTextures() {
    for (let e of this._textures.getValues()) e.dispose();
    this._textures.reset();
  }
  parseTextures(e, t) {
    if (!(e == null || t == null))
      for (let r of e.child("texture").toArray()) {
        if (!this.isXmlElement(r) || !XMLValidator.checkRequiredAttributes(r, ["id"])) continue;
        let a = String(r.attribute("id") ?? "");
        if (a.length === 0 || this._textures.getValue(a) != null) continue;
        let s = new PlaneTexture();
        for (let o of r.child("bitmap").toArray()) {
          if (!this.isXmlElement(o) || !XMLValidator.checkRequiredAttributes(o, ["assetName"])) continue;
          let d = String(o.attribute("assetName") ?? "");
          let c = t.getAsset(d);
          let f = c?.nativeTexture;
          let l = c?.asset;
          let b = f ?? null;
          if (b == null) {
            let _ = l?.content instanceof BitmapData ? l.content : null;
            if (_ != null) {
              b = _.texture;
            }
          }
          if (b != null) {
            if (c?.flipH) {
              let _ = l?.content instanceof BitmapData ? l.content : null;
              b = Rasterizer.getFlipHBitmapData(_)?.texture ?? b;
            }
            if (b != null) {
              s.addBitmap(
                b,
                this.parseNumberAttribute(o, "normalMinX", PlaneTexture.MIN_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(o, "normalMaxX", PlaneTexture.MAX_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(o, "normalMinY", PlaneTexture.MIN_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(o, "normalMaxY", PlaneTexture.MAX_NORMAL_COORDINATE_VALUE),
                d,
              );
            }
          }
        }
        this._textures.add(a, s);
      }
  }
  parsePlaneMaterials(e) {
    if (e != null)
      for (let t of e.child("material").toArray()) {
        if (!this.isXmlElement(t) || !XMLValidator.checkRequiredAttributes(t, ["id"])) continue;
        let r = String(t.attribute("id") ?? "");
        if (r.length === 0) continue;
        let a = new PlaneMaterial();
        for (let s of t.child("materialCellMatrix").toArray()) {
          if (!this.isXmlElement(s)) continue;
          let o = this.parseMatrixRepeatMode(String(s.attribute("repeatMode") ?? ""));
          let d = this.parseMatrixAlign(String(s.attribute("align") ?? ""));
          let c = s.child("materialCellColumn").toArray();
          if (c.length === 0) continue;
          let f = a.addMaterialCellMatrix(
            c.length,
            o,
            d,
            this.parseNumberAttribute(s, "normalMinX", PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(s, "normalMaxX", PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(s, "normalMinY", PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(s, "normalMaxY", PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE),
          );
          for (let l = 0; l < c.length; l++) this.parseMaterialColumnElement(c[l], f, l);
        }
        this._materials.add(r, a);
      }
  }
  parseMaterialColumnElement(e, t, r) {
    if (e == null || t == null) return;
    let a = this.parsePlaneMaterialCellColumn(String(e.attribute("repeatMode") ?? ""));
    let s = this.getIntAttribute(e, "width");
    let o = this.parsePlaneMaterialCells(e);
    t.createColumn(r, s, o, a);
  }
  parsePlaneMaterialCells(e) {
    if (e == null) return null;
    let t = [];
    for (let r of e.child("materialCell").toArray()) {
      if (!this.isXmlElement(r)) continue;
      let a = String(r.attribute("textureId") ?? "");
      let s = null;
      let o = null;
      let d = null;
      let c = 0;
      let f = r.child("extraItemData").toArray()[0] ?? null;
      if (this.isXmlElement(f)) {
        let b = f.child("extraItemTypes").toArray()[0] ?? null;
        let _ = f.child("offsets").toArray()[0] ?? null;
        if (this.isXmlElement(b) && this.isXmlElement(_)) {
          s = this.parseExtraItemTypes(b);
          d = this.parseExtraItemOffsets(_);
          c = d.length;
          if (String(f.attribute("limitMax") ?? "").length > 0) {
            c = this.getIntAttribute(f, "limitMax", c);
          }
        }
      }
      if (s != null) {
        o = [];
        for (let b = 0; b < s.length; b++) {
          let _ = s[b] ?? "";
          let u = this.assetCollection?.getAsset(_) ?? null;
          if (u != null) {
            o.push(u);
          }
        }
      }
      let l = this.getTexture(a);
      t.push(new PlaneMaterialCell(l, o, d, c));
    }
    return t.length > 0 ? t : null;
  }
  parseExtraItemTypes(e) {
    let t = [];
    if (e == null) return t;
    for (let r of e.child("extraItemType").toArray())
      if (this.isXmlElement(r) && XMLValidator.checkRequiredAttributes(r, ["assetName"])) {
        t.push(String(r.attribute("assetName") ?? ""));
      }
    return t;
  }
  parseExtraItemOffsets(e) {
    let t = [];
    if (e == null) return t;
    for (let r of e.child("offset").toArray())
      if (this.isXmlElement(r) && XMLValidator.checkRequiredAttributes(r, ["x", "y"])) {
        t.push(new FlashPoint(this.getIntAttribute(r, "x"), this.getIntAttribute(r, "y")));
      }
    return t;
  }
  parseMatrixRepeatMode(e) {
    switch (e) {
      case "borders":
        return PlaneMaterialCellMatrix.REPEAT_MODE_BORDERS;
      case "center":
        return PlaneMaterialCellMatrix.REPEAT_MODE_CENTER;
      case "first":
        return PlaneMaterialCellMatrix.REPEAT_MODE_FIRST;
      case "last":
        return PlaneMaterialCellMatrix.REPEAT_MODE_LAST;
      case "random":
        return PlaneMaterialCellMatrix.REPEAT_MODE_RANDOM;
      default:
        return PlaneMaterialCellMatrix.REPEAT_MODE_DEFAULT;
    }
  }
  parseMatrixAlign(e) {
    switch (e) {
      case "bottom":
        return PlaneMaterialCellMatrix.ALIGN_BOTTOM;
      case "top":
        return PlaneMaterialCellMatrix.ALIGN_TOP;
      default:
        return PlaneMaterialCellMatrix.ALIGN_DEFAULT;
    }
  }
  parsePlaneMaterialCellColumn(e) {
    switch (e) {
      case "borders":
        return PlaneMaterialCellColumn.REPEAT_MODE_BORDERS;
      case "center":
        return PlaneMaterialCellColumn.REPEAT_MODE_CENTER;
      case "first":
        return PlaneMaterialCellColumn.REPEAT_MODE_FIRST;
      case "last":
        return PlaneMaterialCellColumn.REPEAT_MODE_LAST;
      case "none":
        return PlaneMaterialCellColumn.REPEAT_MODE_NONE;
      default:
        return PlaneMaterialCellColumn.REPEAT_MODE_ALL;
    }
  }
  getIntAttribute(e, t, r = 0) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseInt(a, 0) : r;
  }
  parseNumberAttribute(e, t, r = 0) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseFloat(a) : r;
  }
  isXmlElement(e) {
    return e != null && typeof e == "object" && "attribute" in e && "child" in e;
  }
};
