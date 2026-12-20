var DerSet = class extends Sequence {
  static {
    __name(this, "Set");
  }
  constructor(typeValue = 49, lengthValue = 0) {
    super(typeValue, lengthValue);
  }
  toString() {
    let indent = DER.indent;
    DER.indent += "    ";
    let childrenText = this.join(`
`);
    DER.indent = indent;
    return `${DER.indent}Set[${this.typeValue}][${this.lengthValue}][
${childrenText}
${indent}]`;
  }
};
