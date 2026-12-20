var LinkDataframeCodec = class {
  static {
    __name(this, "LinkDataframeCodec");
  }
  static MAX_ROWS = 12;
  static MAX_TEXT_BYTES = 3e3;
  static MAX_MESSAGE_BYTES = 200;
  static NUMBER_LITERAL = 0;
  static NUMBER_VARIABLE = 1;
  static VARIABLE_TEXT = 2;
  static CUSTOM_MESSAGE = 3;
  static PLACEHOLDER_DESTINATION = 0;
  static VARIABLE_DESTINATION = 1;
  static decode(e, t) {
    t |= 0;
    if (t < 0 || t > this.MAX_ROWS) return null;
    if (e === "" && t === 0) return [];
    let r;
    try {
      r = JSON.parse(e);
    } catch {
      return null;
    }
    if (!Array.isArray(r) || r.length !== t) return null;
    for (let a of r)
      if (!Array.isArray(a) || a.length !== 2 || typeof a[0] != "string" || typeof a[1] != "string") return null;
    return r;
  }
  static normalizeKey(e) {
    return e
      .replace(/_/g, " ")
      .replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, "")
      .replace(/ /g, "_")
      .toLowerCase();
  }
  static keyError(e) {
    e = this.normalizeKey(e);
    return e.length === 0 || e.length > 40
      ? "wiredfurni.error.link.key_length"
      : /^\w+$/.test(e)
        ? null
        : "wiredfurni.error.variables.name_syntax";
  }
  static placeholderError(e) {
    return e.length === 0 || e.length > 40
      ? "wiredfurni.error.placeholder.name_length"
      : /^\w+$/.test(e)
        ? e.toLowerCase() === "trigger_text"
          ? "wiredfurni.error.placeholder.reserved"
          : null
        : "wiredfurni.error.placeholder.name_syntax";
  }
  static isTarget(e) {
    e |= 0;
    return e === 0 || e === 1 || e === -10 || e === -20;
  }
  static isLiteral(e) {
    let t = Number(e);
    return /^-?\d+$/.test(e) && t >= -2147483648 && t <= 2147483647 && t === Math.floor(t);
  }
  static utf8Length(e) {
    let byteArray = new ByteArray();
    byteArray.writeUTFBytes(e);
    return byteArray.length;
  }
  static storageError(e, t, r) {
    return this.utf8Length(e) > this.MAX_TEXT_BYTES || t.join("|").length > 400 || r.join("|").length > 240
      ? "wiredfurni.error.link.configuration_too_large"
      : null;
  }
};
