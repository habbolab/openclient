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
  static decode(text, rowCount) {
    rowCount |= 0;
    if (rowCount < 0 || rowCount > this.MAX_ROWS) return null;
    if (text === "" && rowCount === 0) return [];
    let rows;
    try {
      rows = JSON.parse(text);
    } catch {
      return null;
    }
    if (!Array.isArray(rows) || rows.length !== rowCount) return null;
    for (let row of rows)
      if (!Array.isArray(row) || row.length !== 2 || typeof row[0] != "string" || typeof row[1] != "string")
        return null;
    return rows;
  }
  static normalizeKey(key) {
    return key
      .replace(/_/g, " ")
      .replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, "")
      .replace(/ /g, "_")
      .toLowerCase();
  }
  static keyError(key) {
    key = this.normalizeKey(key);
    return key.length === 0 || key.length > 40
      ? "wiredfurni.error.link.key_length"
      : /^\w+$/.test(key)
        ? null
        : "wiredfurni.error.variables.name_syntax";
  }
  static placeholderError(placeholder) {
    return placeholder.length === 0 || placeholder.length > 40
      ? "wiredfurni.error.placeholder.name_length"
      : /^\w+$/.test(placeholder)
        ? placeholder.toLowerCase() === "trigger_text"
          ? "wiredfurni.error.placeholder.reserved"
          : null
        : "wiredfurni.error.placeholder.name_syntax";
  }
  static isTarget(target) {
    target |= 0;
    return target === 0 || target === 1 || target === -10 || target === -20;
  }
  static isLiteral(text) {
    let value = Number(text);
    return /^-?\d+$/.test(text) && value >= -2147483648 && value <= 2147483647 && value === Math.floor(value);
  }
  static utf8Length(text) {
    let byteArray = new ByteArray();
    byteArray.writeUTFBytes(text);
    return byteArray.length;
  }
  static storageError(stringParam, intParams, variableIds) {
    return this.utf8Length(stringParam) > this.MAX_TEXT_BYTES ||
      intParams.join("|").length > 400 ||
      variableIds.join("|").length > 240
      ? "wiredfurni.error.link.configuration_too_large"
      : null;
  }
};
