var Random = class {
  static {
    __name(this, "Random");
  }
  _state;
  _ready = false;
  _pool = new ByteArray();
  _poolSize = 0;
  pptr = 0;
  seeded = false;
  constructor(e = null) {
    let t = e ?? ARC4;
    let r = new t();
    for (this._state = r, this._poolSize = r.getPoolSize(); this.pptr < this._poolSize;) {
      let a = Math.floor(65536 * Math.random());
      this._pool.writeByte(a >>> 8);
      this._pool.writeByte(a & 255);
      this.pptr += 2;
    }
    this.pptr = 0;
    this.seed();
  }
  seed(e = 0) {
    if (e === 0) {
      e = Date.now();
    }
    let t = Array.from(this._pool.toUint8Array());
    t[this.pptr++] = ((t[this.pptr - 1] ?? 0) ^ (e & 255)) & 255;
    t[this.pptr++] = ((t[this.pptr - 1] ?? 0) ^ ((e >> 8) & 255)) & 255;
    t[this.pptr++] = ((t[this.pptr - 1] ?? 0) ^ ((e >> 16) & 255)) & 255;
    t[this.pptr++] = ((t[this.pptr - 1] ?? 0) ^ ((e >> 24) & 255)) & 255;
    this.pptr %= this._poolSize;
    this._pool = ByteArray.fromBytesCopy(Uint8Array.from(t));
    this.seeded = true;
  }
  autoSeed() {
    let byteArray = new ByteArray();
    let t =
      typeof navigator < "u"
        ? `${navigator.userAgent}|${navigator.platform}|${navigator.language}`
        : typeof process < "u"
          ? `${process.platform}|${process.version}`
          : "unknown";
    byteArray.writeUnsignedInt(System.totalMemory >>> 0);
    byteArray.writeUTF(t);
    byteArray.writeUnsignedInt(getTimer() >>> 0);
    byteArray.writeUnsignedInt(Date.now() >>> 0);
    for (let r of FlashFont.enumerateFonts(true)) {
      byteArray.writeUTF(r.fontName);
      byteArray.writeUTF(r.fontStyle);
      byteArray.writeUTF(r.fontType);
    }
    for (byteArray.position = 0; byteArray.bytesAvailable >= 4;) this.seed(byteArray.readUnsignedInt());
  }
  nextBytes(e, t) {
    for (; t-- > 0;) e.writeByte(this.nextByte());
  }
  nextByte() {
    if (!this._ready) {
      if (!this.seeded) {
        this.autoSeed();
      }
      this._state?.init(this._pool);
      this._pool.length = 0;
      this._pool.position = 0;
      this.pptr = 0;
      this._ready = true;
    }
    return this._state?.next() ?? 0;
  }
  dispose() {
    let e = Array.from(this._pool.toUint8Array(), () => Math.floor(Math.random() * 256));
    this._pool = ByteArray.fromBytesCopy(Uint8Array.from(e));
    this._pool.length = 0;
    this._state?.dispose();
    this._state = null;
    this._poolSize = 0;
    this.pptr = 0;
    Memory.gc();
  }
  toString() {
    return `random-${this._state?.toString() ?? ""}`;
  }
};
