var GraphicAssetPalette = class GraphicAssetPalette {
  constructor(e, t, r) {
    this.primaryColor = t;
    this.secondaryColor = r;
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
  colorizeBitmap(e) {
    let t = e.clone();
    e.paletteMap(
      e,
      e.rect,
      new FlashPoint(0, 0),
      GraphicAssetPalette.BLANK,
      this._palette,
      GraphicAssetPalette.BLANK,
      GraphicAssetPalette.BLANK,
    );
    e.copyChannel(t, e.rect, new FlashPoint(0, 0), BitmapDataChannel.ALPHA, BitmapDataChannel.ALPHA);
    t.dispose();
  }
};
