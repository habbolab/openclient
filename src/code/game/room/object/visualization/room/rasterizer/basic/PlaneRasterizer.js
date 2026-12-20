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
  initializeDimensions(width, height) {
    return true;
  }
  isStaticForNormal(type, scale, normal, hasTexture) {
    return false;
  }
  dispose() {
    for (let plane of this._planes.getValues()) plane.dispose();
    this._planes.dispose();
    this.resetMaterials();
    this._materials.dispose();
    this.resetTextures();
    this._textures.dispose();
    for (let geometry of this._geometries.getValues()) geometry.dispose();
    this._geometries.dispose();
    this._data = null;
    this._assetCollection = null;
  }
  clearCache() {
    for (let plane of this._planes.getValues()) plane.clearCache();
    for (let material of this._materials.getValues()) material.clearCache();
  }
  initialize(data) {
    this._data = data;
  }
  reinitialize() {
    this.resetTextures();
    this.resetMaterials();
    this.initializeAll();
  }
  initializeAssetCollection(assetCollection) {
    if (!(this.data == null || assetCollection == null)) {
      this._assetCollection = assetCollection;
      this.initializeAll();
    }
  }
  render(
    bitmapData,
    type,
    width,
    height,
    scale,
    vector3d,
    useTexture,
    offsetX = 0,
    offsetY = 0,
    maxX = 0,
    maxY = 0,
    timeSinceStartMs = 0,
  ) {
    return null;
  }
  getTextureIdentifier(scale, vector3d) {
    return String(scale);
  }
  getLayers(type) {
    let plane = this.getPlane(type);
    if (plane == null) {
      plane = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    return plane?.getLayers() ?? [];
  }
  getTexture(textureId) {
    return this._textures.getValue(textureId) ?? null;
  }
  getMaterial(materialId) {
    return this._materials.getValue(materialId) ?? null;
  }
  getPlane(type) {
    return this._planes.getValue(type) ?? null;
  }
  addPlane(type, plane) {
    return plane == null || this._planes.getValue(type) != null ? false : (this._planes.add(type, plane), true);
  }
  initializePlanes() {}
  getGeometry(size, horizontalAngle, verticalAngle) {
    let clampedHorizontalAngle = Math.min(90, Math.abs(horizontalAngle));
    let clampedVerticalAngle = Math.min(90, Math.abs(verticalAngle));
    let geometryKey = `${size}_${Math.round(clampedHorizontalAngle)}_${Math.round(clampedVerticalAngle)}`;
    let geometry = this._geometries.getValue(geometryKey) ?? null;
    if (geometry == null) {
      geometry = new RoomGeometry(
        size,
        new Vector3d(clampedHorizontalAngle, clampedVerticalAngle),
        new Vector3d(-10, 0, 0),
      );
      this._geometries.add(geometryKey, geometry);
    }
    return geometry;
  }
  parseVisualizations(plane, visualizationElements) {
    if (plane != null)
      for (let visualizationElement of visualizationElements) {
        if (
          !this.isXmlElement(visualizationElement) ||
          !XMLValidator.checkRequiredAttributes(visualizationElement, ["size"])
        )
          continue;
        let intAttribute = this.getIntAttribute(visualizationElement, "size");
        let horizontalAngle = this.parseNumberAttribute(
          visualizationElement,
          "horizontalAngle",
          FloorPlane.HORIZONTAL_ANGLE_DEFAULT,
        );
        let verticalAngle = this.parseNumberAttribute(
          visualizationElement,
          "verticalAngle",
          FloorPlane.VERTICAL_ANGLE_DEFAULT,
        );
        let layerElements = visualizationElement.child("visualizationLayer").toArray();
        let planeVisualization = plane.createPlaneVisualization(
          intAttribute,
          layerElements.length,
          this.getGeometry(intAttribute, horizontalAngle, verticalAngle),
        );
        if (planeVisualization != null)
          for (let i = 0; i < layerElements.length; i++) {
            let layerElement = layerElements[i];
            if (!this.isXmlElement(layerElement)) continue;
            let materialId = String(layerElement.attribute("materialId") ?? "");
            let material = materialId.length > 0 ? this.getMaterial(materialId) : null;
            let intAttribute = this.getIntAttribute(layerElement, "offset", PlaneVisualizationLayer.DEFAULT_OFFSET);
            let color = this.getIntAttribute(layerElement, "color", FloorPlane.DEFAULT_COLOR);
            let align =
              String(layerElement.attribute("align") ?? "") === "bottom"
                ? PlaneVisualizationLayer.ALIGN_BOTTOM
                : PlaneVisualizationLayer.ALIGN_TOP;
            planeVisualization.setLayer(i, material, color, align, intAttribute);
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
    let texturesElement = this.data?.child("textures");
    if (texturesElement != null && texturesElement.length() > 0) {
      this.parseTextures(texturesElement.toArray()[0], this.assetCollection);
    }
    let materialsElement = this.data?.child("materials");
    if (materialsElement != null && materialsElement.length() > 0) {
      this.parsePlaneMaterials(materialsElement.toArray()[0]);
    }
  }
  resetMaterials() {
    for (let material of this._materials.getValues()) material.dispose();
    this._materials.reset();
  }
  resetTextures() {
    for (let texture of this._textures.getValues()) texture.dispose();
    this._textures.reset();
  }
  parseTextures(texturesElement, graphicAssetCollection) {
    if (!(texturesElement == null || graphicAssetCollection == null))
      for (let textureElement of texturesElement.child("texture").toArray()) {
        if (!this.isXmlElement(textureElement) || !XMLValidator.checkRequiredAttributes(textureElement, ["id"]))
          continue;
        let textureId = String(textureElement.attribute("id") ?? "");
        if (textureId.length === 0 || this._textures.getValue(textureId) != null) continue;
        let planeTexture = new PlaneTexture();
        for (let bitmapElement of textureElement.child("bitmap").toArray()) {
          if (!this.isXmlElement(bitmapElement) || !XMLValidator.checkRequiredAttributes(bitmapElement, ["assetName"]))
            continue;
          let assetName = String(bitmapElement.attribute("assetName") ?? "");
          let asset = graphicAssetCollection.getAsset(assetName);
          let nativeTexture = asset?.nativeTexture;
          let sourceAsset = asset?.asset;
          let texture = nativeTexture ?? null;
          if (texture == null) {
            let sourceBitmapData = sourceAsset?.content instanceof BitmapData ? sourceAsset.content : null;
            if (sourceBitmapData != null) {
              texture = sourceBitmapData.texture;
            }
          }
          if (texture != null) {
            if (asset?.flipH) {
              let sourceBitmapData = sourceAsset?.content instanceof BitmapData ? sourceAsset.content : null;
              texture = Rasterizer.getFlipHBitmapData(sourceBitmapData)?.texture ?? texture;
            }
            if (texture != null) {
              planeTexture.addBitmap(
                texture,
                this.parseNumberAttribute(bitmapElement, "normalMinX", PlaneTexture.MIN_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(bitmapElement, "normalMaxX", PlaneTexture.MAX_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(bitmapElement, "normalMinY", PlaneTexture.MIN_NORMAL_COORDINATE_VALUE),
                this.parseNumberAttribute(bitmapElement, "normalMaxY", PlaneTexture.MAX_NORMAL_COORDINATE_VALUE),
                assetName,
              );
            }
          }
        }
        this._textures.add(textureId, planeTexture);
      }
  }
  parsePlaneMaterials(materialsElement) {
    if (materialsElement != null)
      for (let materialElement of materialsElement.child("material").toArray()) {
        if (!this.isXmlElement(materialElement) || !XMLValidator.checkRequiredAttributes(materialElement, ["id"]))
          continue;
        let materialId = String(materialElement.attribute("id") ?? "");
        if (materialId.length === 0) continue;
        let planeMaterial = new PlaneMaterial();
        for (let matrixElement of materialElement.child("materialCellMatrix").toArray()) {
          if (!this.isXmlElement(matrixElement)) continue;
          let repeatMode = this.parseMatrixRepeatMode(String(matrixElement.attribute("repeatMode") ?? ""));
          let align = this.parseMatrixAlign(String(matrixElement.attribute("align") ?? ""));
          let columnElements = matrixElement.child("materialCellColumn").toArray();
          if (columnElements.length === 0) continue;
          let materialCellMatrix = planeMaterial.addMaterialCellMatrix(
            columnElements.length,
            repeatMode,
            align,
            this.parseNumberAttribute(matrixElement, "normalMinX", PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(matrixElement, "normalMaxX", PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(matrixElement, "normalMinY", PlaneMaterialCellMatrix.MIN_NORMAL_COORDINATE_VALUE),
            this.parseNumberAttribute(matrixElement, "normalMaxY", PlaneMaterialCellMatrix.MAX_NORMAL_COORDINATE_VALUE),
          );
          for (let i = 0; i < columnElements.length; i++)
            this.parseMaterialColumnElement(columnElements[i], materialCellMatrix, i);
        }
        this._materials.add(materialId, planeMaterial);
      }
  }
  parseMaterialColumnElement(columnElement, materialCellMatrix, columnIndex) {
    if (columnElement == null || materialCellMatrix == null) return;
    let repeatMode = this.parsePlaneMaterialCellColumn(String(columnElement.attribute("repeatMode") ?? ""));
    let intAttribute = this.getIntAttribute(columnElement, "width");
    let materialCells = this.parsePlaneMaterialCells(columnElement);
    materialCellMatrix.createColumn(columnIndex, intAttribute, materialCells, repeatMode);
  }
  parsePlaneMaterialCells(columnElement) {
    if (columnElement == null) return null;
    let materialCells = [];
    for (let cellElement of columnElement.child("materialCell").toArray()) {
      if (!this.isXmlElement(cellElement)) continue;
      let textureId = String(cellElement.attribute("textureId") ?? "");
      let extraItemTypes = null;
      let extraItemAssets = null;
      let extraItemOffsets = null;
      let limitMax = 0;
      let extraItemDataElement = cellElement.child("extraItemData").toArray()[0] ?? null;
      if (this.isXmlElement(extraItemDataElement)) {
        let extraItemTypesElement = extraItemDataElement.child("extraItemTypes").toArray()[0] ?? null;
        let offsetsElement = extraItemDataElement.child("offsets").toArray()[0] ?? null;
        if (this.isXmlElement(extraItemTypesElement) && this.isXmlElement(offsetsElement)) {
          extraItemTypes = this.parseExtraItemTypes(extraItemTypesElement);
          extraItemOffsets = this.parseExtraItemOffsets(offsetsElement);
          limitMax = extraItemOffsets.length;
          if (String(extraItemDataElement.attribute("limitMax") ?? "").length > 0) {
            limitMax = this.getIntAttribute(extraItemDataElement, "limitMax", limitMax);
          }
        }
      }
      if (extraItemTypes != null) {
        extraItemAssets = [];
        for (let i = 0; i < extraItemTypes.length; i++) {
          let extraItemType = extraItemTypes[i] ?? "";
          let asset = this.assetCollection?.getAsset(extraItemType) ?? null;
          if (asset != null) {
            extraItemAssets.push(asset);
          }
        }
      }
      let texture = this.getTexture(textureId);
      materialCells.push(new PlaneMaterialCell(texture, extraItemAssets, extraItemOffsets, limitMax));
    }
    return materialCells.length > 0 ? materialCells : null;
  }
  parseExtraItemTypes(extraItemTypesElement) {
    let assetNames = [];
    if (extraItemTypesElement == null) return assetNames;
    for (let extraItemTypeElement of extraItemTypesElement.child("extraItemType").toArray())
      if (
        this.isXmlElement(extraItemTypeElement) &&
        XMLValidator.checkRequiredAttributes(extraItemTypeElement, ["assetName"])
      ) {
        assetNames.push(String(extraItemTypeElement.attribute("assetName") ?? ""));
      }
    return assetNames;
  }
  parseExtraItemOffsets(offsetsElement) {
    let offsets = [];
    if (offsetsElement == null) return offsets;
    for (let offsetElement of offsetsElement.child("offset").toArray())
      if (this.isXmlElement(offsetElement) && XMLValidator.checkRequiredAttributes(offsetElement, ["x", "y"])) {
        offsets.push(
          new FlashPoint(this.getIntAttribute(offsetElement, "x"), this.getIntAttribute(offsetElement, "y")),
        );
      }
    return offsets;
  }
  parseMatrixRepeatMode(repeatMode) {
    switch (repeatMode) {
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
  parseMatrixAlign(align) {
    switch (align) {
      case "bottom":
        return PlaneMaterialCellMatrix.ALIGN_BOTTOM;
      case "top":
        return PlaneMaterialCellMatrix.ALIGN_TOP;
      default:
        return PlaneMaterialCellMatrix.ALIGN_DEFAULT;
    }
  }
  parsePlaneMaterialCellColumn(repeatMode) {
    switch (repeatMode) {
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
  getIntAttribute(element, name, defaultValue = 0) {
    let value = String(element.attribute(name) ?? "");
    return value.length > 0 ? Number.parseInt(value, 0) : defaultValue;
  }
  parseNumberAttribute(element, name, defaultValue = 0) {
    let value = String(element.attribute(name) ?? "");
    return value.length > 0 ? Number.parseFloat(value) : defaultValue;
  }
  isXmlElement(value) {
    return value != null && typeof value == "object" && "attribute" in value && "child" in value;
  }
};
