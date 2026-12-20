var ObjectIdentifier = class {
  static {
    __name(this, "ObjectIdentifier");
  }
  _typeTag;
  _derLength;
  _oidParts = [];
  constructor(typeTag = 0, derLength = 0, source = null) {
    this._typeTag = typeTag;
    this._derLength = derLength;
    if (source instanceof ByteArray) this.parse(source);
    else if (typeof source == "string") this.generate(source);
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
    let encodedBytes = [];
    encodedBytes[0] = Number(this._oidParts[0] ?? 0) * 40 + Number(this._oidParts[1] ?? 0);
    for (let i = 2; i < this._oidParts.length; i++) {
      let part = Number.parseInt(this._oidParts[i] ?? "0", 10);
      if (part < 128) encodedBytes.push(part);
      else if (part < 16384) {
        encodedBytes.push((part >> 7) | 128);
        encodedBytes.push(part & 127);
      } else if (part < 16384 * 128) {
        encodedBytes.push((part >> 14) | 128);
        encodedBytes.push(((part >> 7) & 127) | 128);
        encodedBytes.push(part & 127);
      } else if (part < 16384 * 128 * 128) {
        encodedBytes.push((part >> 21) | 128);
        encodedBytes.push(((part >> 14) & 127) | 128);
        encodedBytes.push(((part >> 7) & 127) | 128);
        encodedBytes.push(part & 127);
      } else throw new Error("OID element bigger than we thought. :(");
    }
    this._derLength = encodedBytes.length;
    if (this._typeTag === 0) {
      this._typeTag = 6;
    }
    let byteArray = new ByteArray();
    byteArray.writeByte(this._typeTag);
    byteArray.writeByte(this._derLength);
    for (let byteValue of encodedBytes) byteArray.writeByte(byteValue);
    byteArray.position = 0;
    return byteArray;
  }
  toString() {
    return `${DER.indent}${this._oidParts.join(".")}`;
  }
  generate(oid) {
    this._oidParts = oid.split(".");
  }
  parse(input) {
    let firstByte = input.readUnsignedByte();
    let parts = [];
    parts.push(Math.floor(firstByte / 40));
    parts.push(firstByte % 40);
    let accumulator = 0;
    for (; input.bytesAvailable > 0;) {
      let byteValue = input.readUnsignedByte();
      let isLastByte = (byteValue & 128) === 0;
      byteValue &= 127;
      accumulator = accumulator * 128 + byteValue;
      if (isLastByte) {
        parts.push(accumulator);
        accumulator = 0;
      }
    }
    this._oidParts = parts.map((part) => String(part));
  }
};
