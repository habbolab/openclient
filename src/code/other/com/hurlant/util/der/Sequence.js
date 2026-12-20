var Sequence = class Sequence extends Array {
  static {
    __name(this, "Sequence");
  }
  typeValue;
  lengthValue;
  constructor(typeValue = 48, lengthValue = 0) {
    super();
    this.typeValue = typeValue;
    this.lengthValue = lengthValue;
  }
  getLength() {
    return this.lengthValue;
  }
  getType() {
    return this.typeValue;
  }
  toDER() {
    let byteArray = new ByteArray();
    for (let i = 0; i < this.length; i++) {
      let r = this[i];
      if (r == null) {
        byteArray.writeByte(5);
        byteArray.writeByte(0);
        continue;
      }
      let a = r.toDER();
      if (a == null) throw new Error("DER encoding not implemented for a child value.");
      byteArray.writeBytes(a);
    }
    return DER.wrapDER(this.typeValue, byteArray);
  }
  toString() {
    let indent = DER.indent;
    let t = [];
    DER.indent += "    ";
    for (let i = 0; i < this.length; i++) {
      let a = this[i];
      if (a == null) continue;
      let s = false;
      for (let o of Object.keys(this))
        if (o !== String(i) && this[o] === a) {
          t.push(`${o}: ${a}`);
          s = true;
          break;
        }
      if (!s) {
        t.push(String(a));
      }
    }
    DER.indent = indent;
    return `${DER.indent}Sequence[${this.typeValue}][${this.lengthValue}][
${t.join(`
`)}
${indent}]`;
  }
  findAttributeValue(e) {
    for (let t of this) {
      if (!(t instanceof Sequence) || t.getType() !== 49) continue;
      let r = t[0];
      if (!(r instanceof Sequence)) continue;
      let a = r[0];
      if (a instanceof ObjectIdentifier && a.toString() === e) return r[1] ?? null;
    }
    return null;
  }
};
