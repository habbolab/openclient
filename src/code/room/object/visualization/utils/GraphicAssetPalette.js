var GraphicAssetPalette = class GraphicAssetPalette {
  constructor(e, primaryColor, secondaryColor) {
    this.primaryColor = primaryColor;
    this.secondaryColor = secondaryColor;
    for (e.position = 0; e.bytesAvailable >= 3;) {
      let a = e.readUnsignedByte();
      let s = e.readUnsignedByte();
      let o = e.readUnsignedByte();
      this._palette.push(((255 << 24) | (a << 16) | (s << 8) | o) >>> 0);
    }
    for (; this._palette.length < 256;) this._palette.push(0);
    for (; GraphicAssetPalette.BLANK.length < 256;) GraphicAssetPalette.BLANK.push(0);
  }
  static {
    __name(this, "GraphicAssetPalette");
  }
  _palette = [];
  static BLANK = [];
  dispose() {
    this._palette = [];
  }
  colorizeBitmap(bitmapData) {
    let t = bitmapData.clone();
    bitmapData.paletteMap(
      bitmapData,
      bitmapData.rect,
      new FlashPoint(0, 0),
      GraphicAssetPalette.BLANK,
      this._palette,
      GraphicAssetPalette.BLANK,
      GraphicAssetPalette.BLANK,
    );
    bitmapData.copyChannel(t, bitmapData.rect, new FlashPoint(0, 0), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    t.dispose();
  }
};
