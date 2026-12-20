var ObjectIdentifier = class {
  static {
    __name(this, "ObjectIdentifier");
  }
  _typeTag;
  _derLength;
  _oidParts = [];
  constructor(typeTag = 0, derLength = 0, r = null) {
    this._typeTag = typeTag;
    this._derLength = derLength;
    if (r instanceof ByteArray) this.parse(r);
    else if (typeof r == "string") this.generate(r);
    else throw new Error("Invalid call to new ObjectIdentifier");
  }
  dump() {
    return `OID[${this._typeTag}][${this._derLength}][${this.toString()}]`;
  }
  getLength() {
    return this._derLength;
  }
  getType() {
    return this._typeTag;
  }
  toDER() {
    let e = [];
    e[0] = Number(this._oidParts[0] ?? 0) * 40 + Number(this._oidParts[1] ?? 0);
    for (let i = 2; i < this._oidParts.length; i++) {
      let a = Number.parseInt(this._oidParts[i] ?? "0", 10);
      if (a < 128) e.push(a);
      else if (a < 16384) {
        e.push((a >> 7) | 128);
        e.push(a & 127);
      } else if (a < 16384 * 128) {
        e.push((a >> 14) | 128);
        e.push(((a >> 7) & 127) | 128);
        e.push(a & 127);
      } else if (a < 16384 * 128 * 128) {
        e.push((a >> 21) | 128);
        e.push(((a >> 14) & 127) | 128);
        e.push(((a >> 7) & 127) | 128);
        e.push(a & 127);
      } else throw new Error("OID element bigger than we thought. :(");
    }
    this._derLength = e.length;
    if (this._typeTag === 0) {
      this._typeTag = 6;
    }
    let byteArray = new ByteArray();
    byteArray.writeByte(this._typeTag);
    byteArray.writeByte(this._derLength);
    for (let r of e) byteArray.writeByte(r);
    byteArray.position = 0;
    return byteArray;
  }
  toString() {
    return `${DER.indent}${this._oidParts.join(".")}`;
  }
  generate(e) {
    this._oidParts = e.split(".");
  }
  parse(e) {
    let t = e.readUnsignedByte();
    let r = [];
    r.push(Math.floor(t / 40));
    r.push(t % 40);
    let a = 0;
    for (; e.bytesAvailable > 0;) {
      let s = e.readUnsignedByte();
      let o = (s & 128) === 0;
      s &= 127;
      a = a * 128 + s;
      if (o) {
        r.push(a);
        a = 0;
      }
    }
    this._oidParts = r.map((s) => String(s));
  }
};
