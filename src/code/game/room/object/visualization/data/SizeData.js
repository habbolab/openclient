var SizeData = class SizeData {
  static {
    __name(this, "SizeData");
  }
  static LAYER_LIMIT = 1e3;
  static DEFAULT_DIRECTION = 0;
  _layerCount;
  _angle;
  _defaultDirection;
  _directions;
  _colors;
  _lastDirectionData = null;
  _lastDirection = -1;
  constructor(layerCount, angle) {
    layerCount = Math.min(SizeData.LAYER_LIMIT, Math.max(0, layerCount));
    angle = Math.min(360, Math.max(1, angle));
    this._layerCount = layerCount;
    this._angle = angle;
    this._defaultDirection = new DirectionData(layerCount);
    this._directions = new HabboMap();
    this._colors = new HabboMap();
  }
  dispose() {
    this._defaultDirection?.dispose();
    this._defaultDirection = null;
    if (this._directions != null) {
      for (let i = 0; i < this._directions.length; i++) this._directions.getWithIndex(i)?.dispose();
      this._directions.dispose();
      this._directions = null;
    }
    this._lastDirectionData = null;
    if (this._colors != null) {
      for (let i = 0; i < this._colors.length; i++) this._colors.getWithIndex(i)?.dispose();
      this._colors.dispose();
      this._colors = null;
    }
  }
  get layerCount() {
    return this._layerCount;
  }
  defineLayers(xml) {
    return xml == null || this._defaultDirection == null
      ? false
      : this.defineDirection(this._defaultDirection, xml.child("layer"));
  }
  defineDirections(xml) {
    if (xml == null || this._directions == null || this._defaultDirection == null) return false;
    let requiredAttributes = ["id"];
    for (let directionItem of xml.child("direction").toArray()) {
      if (
        !(directionItem instanceof Object) ||
        !("attribute" in directionItem) ||
        !XMLValidator.checkRequiredAttributes(directionItem, requiredAttributes)
      )
        return false;
      let directionXml = directionItem;
      let directionId = Number.parseInt(String(directionXml.attribute("id") ?? "0"), 10);
      let directionKey = String(directionId);
      if (this._directions.getValue(directionKey) != null) return false;
      let directionData = new DirectionData(this._layerCount);
      directionData.copyValues(this._defaultDirection);
      if (!this.defineDirection(directionData, directionXml.child("layer"))) {
        directionData.dispose();
        return false;
      }
      this._directions.add(directionKey, directionData);
      this._lastDirection = -1;
      this._lastDirectionData = null;
    }
    return true;
  }
  defineColors(xml) {
    if (xml == null || this._colors == null) return true;
    let idAttributes = ["id"];
    let colorLayerAttributes = ["id", "color"];
    for (let colorItem of xml.child("color").toArray()) {
      if (
        !(colorItem instanceof Object) ||
        !("attribute" in colorItem) ||
        !XMLValidator.checkRequiredAttributes(colorItem, idAttributes)
      )
        return false;
      let colorXml = colorItem;
      let colorId = String(colorXml.attribute("id") ?? "");
      if (this._colors.getValue(colorId) != null) return false;
      let colorData = new ColorData(this._layerCount);
      for (let layerItem of colorXml.child("colorLayer").toArray()) {
        if (
          !(layerItem instanceof Object) ||
          !("attribute" in layerItem) ||
          !XMLValidator.checkRequiredAttributes(layerItem, colorLayerAttributes)
        ) {
          colorData.dispose();
          return false;
        }
        let layerXml = layerItem;
        let layerId = Number.parseInt(String(layerXml.attribute("id") ?? "0"), 10);
        let colorValue = Number.parseInt(String(layerXml.attribute("color") ?? "0"), 16);
        colorData.setColor(colorValue, layerId);
      }
      this._colors.add(colorId, colorData);
    }
    return true;
  }
  getDirectionValue(direction) {
    if (this._directions == null) return SizeData.DEFAULT_DIRECTION;
    let directionValue = Math.trunc((((direction % 360) + 360 + this._angle / 2) % 360) / this._angle);
    if (this._directions.getValue(String(directionValue)) != null) return directionValue;
    directionValue = ((direction % 360) + 360) % 360;
    let smallestDifference = -1;
    let closestIndex = -1;
    for (let i = 0; i < this._directions.length; i++) {
      let key = this._directions.getKey(i);
      let difference = (Number.parseInt(String(key ?? "0"), 10) * this._angle - directionValue + 360) % 360;
      if (difference > 180) {
        difference = 360 - difference;
      }
      if (difference < smallestDifference || smallestDifference < 0) {
        smallestDifference = difference;
        closestIndex = i;
      }
    }
    return closestIndex >= 0
      ? Number.parseInt(String(this._directions.getKey(closestIndex) ?? "0"), 10)
      : SizeData.DEFAULT_DIRECTION;
  }
  getTag(direction, layerId) {
    return this.getDirectionData(direction)?.getTag(layerId) ?? LayerData.DEFAULT_TAG;
  }
  getInk(direction, layerId) {
    return this.getDirectionData(direction)?.getInk(layerId) ?? LayerData.DEFAULT_INK;
  }
  getAlpha(direction, layerId) {
    return this.getDirectionData(direction)?.getAlpha(layerId) ?? LayerData.DEFAULT_ALPHA;
  }
  getColor(layerId, colorId) {
    return this._colors?.getValue(String(colorId))?.getColor(layerId) ?? ColorData.DEFAULT_COLOR;
  }
  getIgnoreMouse(direction, layerId) {
    return this.getDirectionData(direction)?.getIgnoreMouse(layerId) ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  getXOffset(direction, layerId) {
    return this.getDirectionData(direction)?.getXOffset(layerId) ?? LayerData.DEFAULT_X_OFFSET;
  }
  getYOffset(direction, layerId) {
    return this.getDirectionData(direction)?.getYOffset(layerId) ?? LayerData.DEFAULT_Y_OFFSET;
  }
  getZOffset(direction, layerId) {
    return this.getDirectionData(direction)?.getZOffset(layerId) ?? LayerData.DEFAULT_Z_OFFSET;
  }
  getDirectionData(lastDirection) {
    if (lastDirection === this._lastDirection && this._lastDirectionData != null) return this._lastDirectionData;
    let directionData = this._directions?.getValue(String(lastDirection)) ?? null;
    if (directionData == null) {
      directionData = this._defaultDirection;
    }
    this._lastDirection = lastDirection;
    this._lastDirectionData = directionData;
    return directionData;
  }
  defineDirection(directionData, layersXml) {
    if (directionData == null || layersXml == null) return false;
    let requiredAttributes = ["id"];
    for (let layerItem of layersXml.toArray()) {
      if (
        !(layerItem instanceof Object) ||
        !("attribute" in layerItem) ||
        !XMLValidator.checkRequiredAttributes(layerItem, requiredAttributes)
      )
        return false;
      let layerXml = layerItem;
      let layerId = Number.parseInt(String(layerXml.attribute("id") ?? "0"), 10);
      if (layerId < 0 || layerId >= this._layerCount) return false;
      let tag = String(layerXml.attribute("tag") ?? "");
      switch ((tag.length > 0 && directionData.setTag(layerId, tag), String(layerXml.attribute("ink") ?? ""))) {
        case "ADD":
          directionData.setInk(layerId, LayerData.INK_ADD);
          break;
        case "SUBTRACT":
          directionData.setInk(layerId, LayerData.INK_SUBTRACT);
          break;
        case "DARKEN":
          directionData.setInk(layerId, LayerData.INK_DARKEN);
          break;
        case "DIFFERENCE":
          directionData.setInk(layerId, LayerData.INK_DIFFERENCE);
          break;
        case "MULTIPLY":
          directionData.setInk(layerId, LayerData.INK_MULTIPLY);
          break;
        case "INVERT":
          directionData.setInk(layerId, LayerData.INK_INVERT);
          break;
        case "SCREEN":
          directionData.setInk(layerId, LayerData.INK_SCREEN);
          break;
      }
      let alpha = String(layerXml.attribute("alpha") ?? "");
      if (alpha.length > 0) {
        directionData.setAlpha(layerId, Number.parseInt(alpha, 10));
      }
      let ignoreMouse = String(layerXml.attribute("ignoreMouse") ?? "");
      if (ignoreMouse.length > 0) {
        directionData.setIgnoreMouse(layerId, Number.parseInt(ignoreMouse, 10) !== 0);
      }
      let xOffset = String(layerXml.attribute("x") ?? "");
      if (xOffset.length > 0) {
        directionData.setXOffset(layerId, Number.parseInt(xOffset, 10));
      }
      let yOffset = String(layerXml.attribute("y") ?? "");
      if (yOffset.length > 0) {
        directionData.setYOffset(layerId, Number.parseInt(yOffset, 10));
      }
      let zOffset = String(layerXml.attribute("z") ?? "");
      if (zOffset.length > 0) {
        directionData.setZOffset(layerId, Number.parseInt(zOffset, 10) / -1e3);
      }
    }
    return true;
  }
};
