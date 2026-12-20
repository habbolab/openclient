var PlaneVisualizationAnimationLayer = class {
  static {
    __name(this, "PlaneVisualizationAnimationLayer");
  }
  _isDisposed = false;
  _items = [];
  get disposed() {
    return this._isDisposed;
  }
  constructor(xml, graphicAssetCollection) {
    if (!(xml == null || graphicAssetCollection == null))
      for (let itemNode of xml.child("item").toArray()) {
        if (!this.isXmlElement(itemNode)) continue;
        let asset = graphicAssetCollection.getAsset(String(itemNode.attribute("asset") ?? ""));
        let nativeTexture = asset?.nativeTexture ?? asset?.asset?.content?.texture ?? null;
        if (nativeTexture != null) {
          this._items.push(
            new AnimationItem(
              Number.parseFloat(String(itemNode.attribute("x") ?? "0")),
              Number.parseFloat(String(itemNode.attribute("y") ?? "0")),
              Number.parseFloat(String(itemNode.attribute("speedX") ?? "0")),
              Number.parseFloat(String(itemNode.attribute("speedY") ?? "0")),
              nativeTexture,
            ),
          );
        }
      }
  }
  dispose() {
    this._isDisposed = true;
    for (let item of this._items) item.dispose();
    this._items = [];
  }
  clearCache() {}
  render(
    bitmapData,
    width,
    height,
    vector3d,
    offsetX,
    offsetY,
    tileWidth,
    tileHeight,
    unscaledMaxX,
    unscaledMaxY,
    time,
  ) {
    if (bitmapData == null) return null;
    if (tileWidth > 0 && tileHeight > 0)
      for (let item of this._items) {
        let texture = item.texture;
        if (texture == null) continue;
        let position = item.getPosition(tileWidth, tileHeight, unscaledMaxX, unscaledMaxY, time);
        position.x = Math.trunc(position.x - offsetX);
        position.y = Math.trunc(position.y - offsetY);
        let tilePositions = [
          [position.x, position.y],
          [position.x - tileWidth, position.y],
          [position.x, position.y - tileHeight],
          [position.x - tileWidth, position.y - tileHeight],
        ];
        for (let [tileX, tileY] of tilePositions)
          if (
            tileX > -texture.width &&
            tileX < bitmapData.width &&
            tileY > -texture.height &&
            tileY < bitmapData.height
          ) {
            let sprite = new Sprite(texture);
            sprite.position.set(tileX, tileY);
            renderContainerToTexture(bitmapData, sprite, false);
            sprite.destroy();
          }
      }
    return bitmapData;
  }
  isXmlElement(value) {
    return value != null && typeof value == "object" && "attribute" in value && "child" in value;
  }
};
