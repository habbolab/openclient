var DerSet = class extends Sequence {
  static {
    __name(this, "Set");
  }
  constructor(e = 49, t = 0) {
    super(e, t);
  }
  toString() {
    let indent = DER.indent;
    DER.indent += "    ";
    let t = this.join(`
`);
    DER.indent = indent;
    return `${DER.indent}Set[${this.typeValue}][${this.lengthValue}][
${t}
${indent}]`;
  }
};
