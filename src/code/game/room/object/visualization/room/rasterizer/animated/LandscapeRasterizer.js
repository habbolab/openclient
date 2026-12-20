var LandscapeRasterizer = class LandscapeRasterizer extends PlaneRasterizer {
  static {
    __name(this, "LandscapeRasterizer");
  }
  static UPDATE_INTERVAL = 500;
  _landscapeWidth = 0;
  _landscapeHeight = 0;
  initializeDimensions(width, height) {
    this._landscapeWidth = Math.max(0, width);
    this._landscapeHeight = Math.max(0, height);
    return true;
  }
  initializePlanes() {
    let landscapes = this.data?.child("landscapes") ?? null;
    if (landscapes?.length() != null && landscapes.length() > 0) {
      this.parseLandscapes(landscapes.toArray()[0]);
    }
  }
  render(
    bitmapData,
    type,
    width,
    height,
    size,
    vector3d,
    hasTexture,
    textureOffsetX = 0,
    textureOffsetY = 0,
    textureMaxX = 0,
    textureMaxY = 0,
    time = 0,
  ) {
    let plane = this.getPlane(type);
    if (plane == null) {
      plane = this.getPlane(PlaneRasterizer.DEFAULT_TYPE);
    }
    if (plane == null) return null;
    let planeTexture = plane.render(
      bitmapData,
      width,
      height,
      size,
      vector3d,
      hasTexture,
      textureOffsetX,
      textureOffsetY,
      textureMaxX,
      textureMaxY,
      time,
    );
    return planeTexture == null
      ? null
      : !plane.isStatic(size) && LandscapeRasterizer.UPDATE_INTERVAL > 0
        ? new PlaneBitmapData(
            planeTexture,
            Math.round(time / LandscapeRasterizer.UPDATE_INTERVAL) * LandscapeRasterizer.UPDATE_INTERVAL +
              LandscapeRasterizer.UPDATE_INTERVAL,
          )
        : new PlaneBitmapData(planeTexture, -1);
  }
  getTextureIdentifier(size, vector3d) {
    return vector3d == null ? super.getTextureIdentifier(size, vector3d) : `${size}_${vector3d.x < 0 ? 0 : 1}`;
  }
  parseLandscapes(landscapesXml) {
    if (landscapesXml == null) return;
    let randomSeed = Math.random() * 654321;
    for (let landscapeNode of landscapesXml.child("landscape").toArray()) {
      if (!this.isXmlElement(landscapeNode) || !XMLValidator.checkRequiredAttributes(landscapeNode, ["id"])) continue;
      let landscapeId = String(landscapeNode.attribute("id") ?? "");
      let landscapePlane = new LandscapePlane();
      for (let visualizationNode of landscapeNode.child("animatedVisualization").toArray()) {
        if (!this.isXmlElement(visualizationNode) || !XMLValidator.checkRequiredAttributes(visualizationNode, ["size"]))
          continue;
        let intAttribute = this.getIntAttribute(visualizationNode, "size");
        let horizontalAngle = this.parseNumberAttribute(
          visualizationNode,
          "horizontalAngle",
          LandscapePlane.HORIZONTAL_ANGLE_DEFAULT,
        );
        let verticalAngle = this.parseNumberAttribute(
          visualizationNode,
          "verticalAngle",
          LandscapePlane.VERTICAL_ANGLE_DEFAULT,
        );
        let layerCount =
          visualizationNode.child("visualizationLayer").length() + visualizationNode.child("animationLayer").length();
        let planeVisualization = landscapePlane.createPlaneVisualization(
          intAttribute,
          layerCount,
          this.getGeometry(intAttribute, horizontalAngle, verticalAngle),
        );
        if (planeVisualization == null) continue;
        Randomizer.setSeed(randomSeed);
        let layerNodes = visualizationNode.children().toArray();
        for (let i = 0; i < layerNodes.length; i++) {
          let layerNode = layerNodes[i];
          if (this.isXmlElement(layerNode))
            if (String(layerNode.name()) === "visualizationLayer") {
              let materialId = String(layerNode.attribute("materialId") ?? "");
              let material = materialId.length > 0 ? this.getMaterial(materialId) : null;
              let intAttribute = this.getIntAttribute(layerNode, "offset", PlaneVisualizationLayer.DEFAULT_OFFSET);
              let color = this.getIntAttribute(layerNode, "color", LandscapePlane.DEFAULT_COLOR);
              let alignment =
                String(layerNode.attribute("align") ?? "") === "bottom"
                  ? PlaneVisualizationLayer.ALIGN_BOTTOM
                  : PlaneVisualizationLayer.ALIGN_TOP;
              planeVisualization.setLayer(i, material, color, alignment, intAttribute);
            } else if (String(layerNode.name()) === "animationLayer") {
              planeVisualization.setAnimationLayer(i, layerNode, this.assetCollection);
            }
        }
      }
      landscapePlane.initializeDimensions(this._landscapeWidth, this._landscapeHeight);
      if (!this.addPlane(landscapeId, landscapePlane)) {
        landscapePlane.dispose();
      }
    }
  }
  isXmlElement(value) {
    return value != null && typeof value == "object" && "attribute" in value && "child" in value;
  }
};
