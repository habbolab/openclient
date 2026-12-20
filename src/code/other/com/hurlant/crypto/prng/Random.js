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
  constructor(stateClass = null) {
    let prngClass = stateClass ?? ARC4;
    let state = new prngClass();
    for (this._state = state, this._poolSize = state.getPoolSize(); this.pptr < this._poolSize;) {
      let value = Math.floor(65536 * Math.random());
      this._pool.writeByte(value >>> 8);
      this._pool.writeByte(value & 255);
      this.pptr += 2;
    }
    this.pptr = 0;
    this.seed();
  }
  seed(seedValue = 0) {
    if (seedValue === 0) {
      seedValue = Date.now();
    }
    let poolBytes = Array.from(this._pool.toUint8Array());
    poolBytes[this.pptr++] = ((poolBytes[this.pptr - 1] ?? 0) ^ (seedValue & 255)) & 255;
    poolBytes[this.pptr++] = ((poolBytes[this.pptr - 1] ?? 0) ^ ((seedValue >> 8) & 255)) & 255;
    poolBytes[this.pptr++] = ((poolBytes[this.pptr - 1] ?? 0) ^ ((seedValue >> 16) & 255)) & 255;
    poolBytes[this.pptr++] = ((poolBytes[this.pptr - 1] ?? 0) ^ ((seedValue >> 24) & 255)) & 255;
    this.pptr %= this._poolSize;
    this._pool = ByteArray.fromBytesCopy(Uint8Array.from(poolBytes));
    this.seeded = true;
  }
  autoSeed() {
    let byteArray = new ByteArray();
    let environment =
      typeof navigator < "u"
        ? `${navigator.userAgent}|${navigator.platform}|${navigator.language}`
        : typeof process < "u"
          ? `${process.platform}|${process.version}`
          : "unknown";
    byteArray.writeUnsignedInt(System.totalMemory >>> 0);
    byteArray.writeUTF(environment);
    byteArray.writeUnsignedInt(getTimer() >>> 0);
    byteArray.writeUnsignedInt(Date.now() >>> 0);
    for (let font of FlashFont.enumerateFonts(true)) {
      byteArray.writeUTF(font.fontName);
      byteArray.writeUTF(font.fontStyle);
      byteArray.writeUTF(font.fontType);
    }
    for (byteArray.position = 0; byteArray.bytesAvailable >= 4;) this.seed(byteArray.readUnsignedInt());
  }
  nextBytes(bytes, length) {
    for (; length-- > 0;) bytes.writeByte(this.nextByte());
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
    let randomBytes = Array.from(this._pool.toUint8Array(), () => Math.floor(Math.random() * 256));
    this._pool = ByteArray.fromBytesCopy(Uint8Array.from(randomBytes));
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
