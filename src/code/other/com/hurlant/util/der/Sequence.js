var Sequence = class Sequence extends Array {
  static {
    __name(this, "Sequence");
  }
  typeValue;
  lengthValue;
  constructor(e = 48, t = 0) {
    super();
    this.typeValue = e;
    this.lengthValue = t;
  }
  getLength() {
    return this.lengthValue;
  }
  getType() {
    return this.typeValue;
  }
  toDER() {
    let e = new ByteArray();
    for (let t = 0; t < this.length; t++) {
      let r = this[t];
      if (r == null) {
        e.writeByte(5);
        e.writeByte(0);
        continue;
      }
      let a = r.toDER();
      if (a == null) throw new Error("DER encoding not implemented for a child value.");
      e.writeBytes(a);
    }
    return DER.wrapDER(this.typeValue, e);
  }
  toString() {
    let e = DER.indent;
    let t = [];
    DER.indent += "    ";
    for (let r = 0; r < this.length; r++) {
      let a = this[r];
      if (a == null) continue;
      let s = false;
      for (let o of Object.keys(this))
        if (o !== String(r) && this[o] === a) {
          t.push(`${o}: ${a}`);
          s = true;
          break;
        }
      if (!s) {
        t.push(String(a));
      }
    }
    DER.indent = e;
    return `${DER.indent}Sequence[${this.typeValue}][${this.lengthValue}][
${t.join(`
`)}
${e}]`;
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
