var PlaneVisualizationAnimationLayer = class {
  static {
    __name(this, "PlaneVisualizationAnimationLayer");
  }
  _isDisposed = false;
  _items = [];
  get disposed() {
    return this._isDisposed;
  }
  constructor(e, graphicAssetCollection) {
    if (!(e == null || graphicAssetCollection == null))
      for (let r of e.child("item").toArray()) {
        if (!this.isXmlElement(r)) continue;
        let asset = graphicAssetCollection.getAsset(String(r.attribute("asset") ?? ""));
        let nativeTexture = asset?.nativeTexture ?? asset?.asset?.content?.texture ?? null;
        if (nativeTexture != null) {
          this._items.push(
            new AnimationItem(
              Number.parseFloat(String(r.attribute("x") ?? "0")),
              Number.parseFloat(String(r.attribute("y") ?? "0")),
              Number.parseFloat(String(r.attribute("speedX") ?? "0")),
              Number.parseFloat(String(r.attribute("speedY") ?? "0")),
              nativeTexture,
            ),
          );
        }
      }
  }
  dispose() {
    this._isDisposed = true;
    for (let e of this._items) e.dispose();
    this._items = [];
  }
  clearCache() {}
  render(bitmapData, t, r, vector3d, s, o, d, c, f, l, b) {
    if (bitmapData == null) return null;
    if (d > 0 && c > 0)
      for (let _ of this._items) {
        let texture = _.texture;
        if (texture == null) continue;
        let position = _.getPosition(d, c, f, l, b);
        position.x = Math.trunc(position.x - s);
        position.y = Math.trunc(position.y - o);
        let m = [
          [position.x, position.y],
          [position.x - d, position.y],
          [position.x, position.y - c],
          [position.x - d, position.y - c],
        ];
        for (let [v, w] of m)
          if (v > -texture.width && v < bitmapData.width && w > -texture.height && w < bitmapData.height) {
            let sprite = new Sprite(texture);
            sprite.position.set(v, w);
            renderContainerToTexture(bitmapData, sprite, false);
            sprite.destroy();
          }
      }
    return bitmapData;
  }
  isXmlElement(e) {
    return e != null && typeof e == "object" && "attribute" in e && "child" in e;
  }
};
