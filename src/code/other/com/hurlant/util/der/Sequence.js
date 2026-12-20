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
      let child = this[i];
      if (child == null) {
        byteArray.writeByte(5);
        byteArray.writeByte(0);
        continue;
      }
      let childDer = child.toDER();
      if (childDer == null) throw new Error("DER encoding not implemented for a child value.");
      byteArray.writeBytes(childDer);
    }
    return DER.wrapDER(this.typeValue, byteArray);
  }
  toString() {
    let indent = DER.indent;
    let lines = [];
    DER.indent += "    ";
    for (let i = 0; i < this.length; i++) {
      let child = this[i];
      if (child == null) continue;
      let labeled = false;
      for (let key of Object.keys(this))
        if (key !== String(i) && this[key] === child) {
          lines.push(`${key}: ${child}`);
          labeled = true;
          break;
        }
      if (!labeled) {
        lines.push(String(child));
      }
    }
    DER.indent = indent;
    return `${DER.indent}Sequence[${this.typeValue}][${this.lengthValue}][
${lines.join(`
`)}
${indent}]`;
  }
  findAttributeValue(oid) {
    for (let child of this) {
      if (!(child instanceof Sequence) || child.getType() !== 49) continue;
      let attribute = child[0];
      if (!(attribute instanceof Sequence)) continue;
      let identifier = attribute[0];
      if (identifier instanceof ObjectIdentifier && identifier.toString() === oid) return attribute[1] ?? null;
    }
    return null;
  }
};
