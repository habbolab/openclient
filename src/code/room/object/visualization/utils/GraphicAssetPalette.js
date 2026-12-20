var GraphicAssetPalette = class GraphicAssetPalette {
  constructor(bytes, primaryColor, secondaryColor) {
    this.primaryColor = primaryColor;
    this.secondaryColor = secondaryColor;
    for (bytes.position = 0; bytes.bytesAvailable >= 3;) {
      let red = bytes.readUnsignedByte();
      let green = bytes.readUnsignedByte();
      let blue = bytes.readUnsignedByte();
      this._palette.push(((255 << 24) | (red << 16) | (green << 8) | blue) >>> 0);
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
    let original = bitmapData.clone();
    bitmapData.paletteMap(
      bitmapData,
      bitmapData.rect,
      new FlashPoint(0, 0),
      GraphicAssetPalette.BLANK,
      this._palette,
      GraphicAssetPalette.BLANK,
      GraphicAssetPalette.BLANK,
    );
    bitmapData.copyChannel(
      original,
      bitmapData.rect,
      new FlashPoint(0, 0),
      BitmapDataChannel.ALPHA,
      BitmapDataChannel.ALPHA,
    );
    original.dispose();
  }
};
