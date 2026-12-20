var VariableLeaderboardConfigCodec = class VariableLeaderboardConfigCodec {
  static {
    __name(this, "VariableLeaderboardConfigCodec");
  }
  static INT_PARAM_COUNT = 19;
  static VARIABLE_ID_COUNT = 12;
  static STRING_FIELD_COUNT = 17;
  static MAX_COLUMNS = 4;
  static MAX_DISPLAY_OVERRIDES = 10;
  static MAX_SELECTABLE_CHOICES = 10;
  static MAX_INT_PARAMS_STORAGE_LENGTH = 400;
  static MAX_VARIABLE_IDS_STORAGE_LENGTH = 240;
  static MAX_STRING_PARAM_UTF8_LENGTH = 1e3;
  static _r1c99d0e75cb82f = 14;
  static _rea0ca26223c2b4 = 14;
  static MIN_TITLE_LENGTH = 1;
  static MAX_TITLE_LENGTH = 50;
  static MAX_DESCRIPTION_LENGTH = 80;
  static MIN_COLUMN_LABEL_LENGTH = 2;
  static MAX_COLUMN_LABEL_LENGTH = 12;
  static MIN_OVERRIDE_LENGTH = 1;
  static MAX_OVERRIDE_LENGTH = 22;
  static MIN_OFFSET_X = -32;
  static MAX_OFFSET_X = 32;
  static MAX_SIGNED_LONG = "9223372036854775807";
  static MIN_SIGNED_LONG_MAGNITUDE = "9223372036854775808";
  static DEFAULT_USERNAME_LABEL = "Username";
  static DEFAULT_VALUE_LABEL = "Value";
  static decodeParams(e, t, r) {
    let a = VariableLeaderboardConfigCodec;
    a.requireArray(e, "integer parameters");
    a.requireArray(t, "variable IDs");
    if (r == null) throw a.invalid("missing string parameter");
    a.validateIntParamTypes(e);
    a.validateVariableIdTypes(t);
    a.validateStorageLengths(e, t, r);
    if (r.length === 0) return a.decodeUnpublished();
    if (e.length < a._rea0ca26223c2b4) throw a.invalid(`expected at least ${a._rea0ca26223c2b4} integer parameters`);
    if (t.length < a.VARIABLE_ID_COUNT) throw a.invalid(`expected at least ${a.VARIABLE_ID_COUNT} variable IDs`);
    let s = e[0];
    a.validateSortMode(s);
    let o = e[1];
    if (o < 1 || o > a.MAX_COLUMNS) throw a.invalid("invalid column count");
    let d = a.decodeStrings(r);
    let c = [];
    for (let i = 0; i < o; i++) {
      let C = e[2 + i];
      a.validateColumnType(C);
      if (C === VariableLeaderboardColumnType.UNUSED) throw a.invalid("active column cannot be unused");
      let W =
        a._r1c99d0e75cb82f + i < e.length ? e[a._r1c99d0e75cb82f + i] : VariableLeaderboardColumnData.defaultWidth(C);
      if (!VariableLeaderboardColumnData.isValidWidth(W)) {
        W = VariableLeaderboardColumnData.defaultWidth(C);
      }
      c.push(new VariableLeaderboardColumnData(C, d[2 + i], W));
    }
    let f = a.decodeBoolean(e[6], "filter enabled");
    let l = f && a.decodeBoolean(e[7], "comparison enabled");
    let b = l ? e[8] : VariableLeaderboardConfig.OPERAND_LITERAL;
    if (l) {
      a.validateOperandKind(b);
    }
    let _ = e[9];
    if (_ < 0 || _ > a.MAX_DISPLAY_OVERRIDES) throw a.invalid("invalid display override count");
    let u = f ? a.canonicalizeNullVariableId(t[0]) : VariableLeaderboardConfig.NULL_VARIABLE_ID;
    if (f && a.isNullVariableId(u)) throw a.invalid("enabled filter requires a variable ID");
    let p = VariableLeaderboardConfig.NULL_VARIABLE_ID;
    let m = "";
    if (l) {
      if (b === VariableLeaderboardConfig.OPERAND_LITERAL) {
        m = d[6];
        if (!a.isCanonicalSignedLong(m))
          throw a.invalid("literal comparison must contain a canonical signed 64-bit literal");
      } else if (((p = a.canonicalizeNullVariableId(t[1])), a.isNullVariableId(p)))
        throw a.invalid("global comparison requires a variable ID");
    }
    let v = Object.create(null);
    for (let i = 0; i < _; i++) {
      let C = t[2 + i];
      let W = d[7 + i];
      if (a.isNullVariableId(C) || W.length === 0)
        throw a.invalid("populated display override must have an ID and name");
      if (Object.prototype.hasOwnProperty.call(v, C)) throw a.invalid("duplicate display override ID");
      v[C] = W;
    }
    let variableLeaderboardConfig = new VariableLeaderboardConfig(
      d[0],
      d[1],
      c,
      s,
      f,
      u,
      l,
      b,
      p,
      m,
      v,
      new VariableLeaderboardLocationData(e[10], e[11], e[12], e[13]),
      e[18],
    );
    a.validate(variableLeaderboardConfig);
    return variableLeaderboardConfig;
  }
  static encode(variableLeaderboardConfig) {
    let t = VariableLeaderboardConfigCodec;
    t.validate(variableLeaderboardConfig);
    let columns = variableLeaderboardConfig.columns;
    let displayOverrideIds = variableLeaderboardConfig.displayOverrideIds;
    let s = [variableLeaderboardConfig.sortMode, columns.length | 0];
    for (let i = 0; i < t.MAX_COLUMNS; i++)
      s.push(i < columns.length ? columns[i].type : VariableLeaderboardColumnType.UNUSED);
    s.push(
      variableLeaderboardConfig.filterEnabled ? 1 : 0,
      variableLeaderboardConfig.comparisonEnabled ? 1 : 0,
      variableLeaderboardConfig.operandKind,
      displayOverrideIds.length | 0,
      variableLeaderboardConfig.location.tileX,
      variableLeaderboardConfig.location.tileY,
      variableLeaderboardConfig.location.offsetX,
      variableLeaderboardConfig.location.altitude,
    );
    for (let i = 0; i < t.MAX_COLUMNS; i++)
      s.push(i < columns.length ? columns[i].width : VariableLeaderboardColumnData.WIDTH_SMALL);
    s.push(variableLeaderboardConfig.pageSizeOption);
    let o = [
      t.canonicalizeNullVariableId(variableLeaderboardConfig.filterVariableId),
      t.canonicalizeNullVariableId(variableLeaderboardConfig.globalOperandVariableId),
      ...displayOverrideIds,
    ];
    for (; o.length < t.VARIABLE_ID_COUNT;) o.push(VariableLeaderboardConfig.NULL_VARIABLE_ID);
    let d = [variableLeaderboardConfig.title, variableLeaderboardConfig.description];
    for (let i = 0; i < t.MAX_COLUMNS; i++) d.push(i < columns.length ? columns[i].label : "");
    d.push(variableLeaderboardConfig.literal);
    for (let f of displayOverrideIds) d.push(variableLeaderboardConfig.displayOverrideFor(f));
    for (; d.length < t.STRING_FIELD_COUNT;) d.push("");
    let c = t.encodeStrings(d);
    t.validateStorageLengths(s, o, c);
    return { intParams: s, variableIds: o, stringParam: c };
  }
  static validate(variableLeaderboardConfig) {
    let t = VariableLeaderboardConfigCodec;
    if (variableLeaderboardConfig == null) throw t.invalid("missing configuration");
    if (!t.hasLength(variableLeaderboardConfig.title, t.MIN_TITLE_LENGTH, t.MAX_TITLE_LENGTH))
      throw t.invalid("invalid title length");
    if (!t.hasLength(variableLeaderboardConfig.description, 0, t.MAX_DESCRIPTION_LENGTH))
      throw t.invalid("invalid description length");
    t.validateSortMode(variableLeaderboardConfig.sortMode);
    if (
      variableLeaderboardConfig.pageSizeOption < 0 ||
      variableLeaderboardConfig.pageSizeOption >= VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.length
    )
      throw t.invalid("invalid page size option");
    t.validateOperandKind(variableLeaderboardConfig.operandKind);
    let columns = variableLeaderboardConfig.columns;
    if (columns.length < 1 || columns.length > t.MAX_COLUMNS) throw t.invalid("invalid column count");
    if (columns[0] == null || columns[0].type !== VariableLeaderboardColumnType.USERNAME)
      throw t.invalid("first column must be Username");
    let a = new Set();
    for (let o of columns) {
      if (o == null) throw t.invalid("missing column");
      t.validateColumnType(o.type);
      if (o.type === VariableLeaderboardColumnType.UNUSED) throw t.invalid("active column cannot be unused");
      if (a.has(o.type)) throw t.invalid("duplicate column type");
      a.add(o.type);
      if (!t.hasLength(o.label, t.MIN_COLUMN_LABEL_LENGTH, t.MAX_COLUMN_LABEL_LENGTH))
        throw t.invalid("invalid column label length");
      if (!VariableLeaderboardColumnData.isValidWidth(o.width)) throw t.invalid("invalid column width");
    }
    t.validateConditionalFields(variableLeaderboardConfig);
    let displayOverrideIds = variableLeaderboardConfig.displayOverrideIds;
    if (displayOverrideIds.length > t.MAX_DISPLAY_OVERRIDES) throw t.invalid("too many display overrides");
    for (let o of displayOverrideIds) {
      if (t.isNullVariableId(o)) throw t.invalid("display override requires a variable ID");
      if (!t.hasLength(variableLeaderboardConfig.displayOverrideFor(o), t.MIN_OVERRIDE_LENGTH, t.MAX_OVERRIDE_LENGTH))
        throw t.invalid("invalid display override length");
    }
    if (variableLeaderboardConfig.location == null) throw t.invalid("missing location");
    if (
      variableLeaderboardConfig.location.offsetX < t.MIN_OFFSET_X ||
      variableLeaderboardConfig.location.offsetX > t.MAX_OFFSET_X
    )
      throw t.invalid("offsetX must be between -32 and 32");
  }
  static isCanonicalSignedLong(e) {
    if (e == null || e.length === 0) return false;
    let t = e.charAt(0) === "-";
    let r = t ? e.substring(1) : e;
    if (!this.isCanonicalUnsignedDecimal(r) || (t && r === "0")) return false;
    let a = t ? this.MIN_SIGNED_LONG_MAGNITUDE : this.MAX_SIGNED_LONG;
    return r.length !== a.length ? r.length < a.length : this.compareSerializedIds(r, a) <= 0;
  }
  static decodeUnpublished() {
    return new VariableLeaderboardConfig(
      "",
      "",
      [
        new VariableLeaderboardColumnData(
          VariableLeaderboardColumnType.USERNAME,
          this.DEFAULT_USERNAME_LABEL,
          VariableLeaderboardColumnData.WIDTH_XL,
        ),
        new VariableLeaderboardColumnData(
          VariableLeaderboardColumnType.VALUE,
          this.DEFAULT_VALUE_LABEL,
          VariableLeaderboardColumnData.WIDTH_SMALL,
        ),
      ],
      VariableLeaderboardSortMode.HIGHEST_VALUE,
      false,
      VariableLeaderboardConfig.NULL_VARIABLE_ID,
      false,
      VariableLeaderboardConfig.OPERAND_LITERAL,
      VariableLeaderboardConfig.NULL_VARIABLE_ID,
      "",
      {},
      new VariableLeaderboardLocationData(0, 0, 0, 0),
    );
  }
  static validateConditionalFields(variableLeaderboardConfig) {
    if (!variableLeaderboardConfig.filterEnabled) {
      if (
        !this.isNullVariableId(variableLeaderboardConfig.filterVariableId) ||
        !this.isNullVariableId(variableLeaderboardConfig.globalOperandVariableId) ||
        variableLeaderboardConfig.comparisonEnabled ||
        variableLeaderboardConfig.operandKind !== VariableLeaderboardConfig.OPERAND_LITERAL ||
        variableLeaderboardConfig.literal.length !== 0
      )
        throw this.invalid("disabled filter must be canonical");
      return;
    }
    if (!this.isPopulatedVariableId(variableLeaderboardConfig.filterVariableId))
      throw this.invalid("enabled filter requires a variable ID");
    if (!variableLeaderboardConfig.comparisonEnabled) {
      if (
        !this.isNullVariableId(variableLeaderboardConfig.globalOperandVariableId) ||
        variableLeaderboardConfig.operandKind !== VariableLeaderboardConfig.OPERAND_LITERAL ||
        variableLeaderboardConfig.literal.length !== 0
      )
        throw this.invalid("disabled comparison must be canonical");
      return;
    }
    if (variableLeaderboardConfig.operandKind === VariableLeaderboardConfig.OPERAND_LITERAL) {
      if (
        !this.isNullVariableId(variableLeaderboardConfig.globalOperandVariableId) ||
        !this.isCanonicalSignedLong(variableLeaderboardConfig.literal)
      )
        throw this.invalid("literal comparison must contain a canonical signed 64-bit literal");
    } else if (
      variableLeaderboardConfig.operandKind === VariableLeaderboardConfig.OPERAND_VARIABLE &&
      (!this.isPopulatedVariableId(variableLeaderboardConfig.globalOperandVariableId) ||
        variableLeaderboardConfig.literal.length !== 0)
    )
      throw this.invalid("global comparison must contain a global variable ID only");
  }
  static decodeStrings(e) {
    let t = e.split("	");
    return Array.from({ length: this.STRING_FIELD_COUNT }, (r, a) => (a < t.length ? String(t[a]) : ""));
  }
  static encodeStrings(e) {
    if (e == null || e.length !== this.STRING_FIELD_COUNT) throw this.invalid("incorrect string field count");
    return e.join("	");
  }
  static validateSortMode(e) {
    switch (e | 0) {
      case VariableLeaderboardSortMode.HIGHEST_VALUE:
      case VariableLeaderboardSortMode.LOWEST_VALUE:
      case VariableLeaderboardSortMode.OLDEST_CREATION:
      case VariableLeaderboardSortMode.LATEST_CREATION:
      case VariableLeaderboardSortMode.OLDEST_UPDATE:
      case VariableLeaderboardSortMode.LATEST_UPDATE:
        return;
      default:
        throw this.invalid(`unknown sort mode ${e | 0}`);
    }
  }
  static validateColumnType(e) {
    switch (e | 0) {
      case VariableLeaderboardColumnType.UNUSED:
      case VariableLeaderboardColumnType.USERNAME:
      case VariableLeaderboardColumnType.VALUE:
      case VariableLeaderboardColumnType.LAST_UPDATE:
      case VariableLeaderboardColumnType.CREATION:
      case VariableLeaderboardColumnType.LEVEL:
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return;
      default:
        throw this.invalid(`unknown column type ${e | 0}`);
    }
  }
  static validateOperandKind(e) {
    e |= 0;
    if (e !== VariableLeaderboardConfig.OPERAND_LITERAL && e !== VariableLeaderboardConfig.OPERAND_VARIABLE)
      throw this.invalid(`unknown operand kind ${e}`);
  }
  static decodeBoolean(e, t) {
    e |= 0;
    if (e === 0) return false;
    if (e === 1) return true;
    throw this.invalid(`${t} must be zero or one`);
  }
  static validateStorageLengths(e, t, r) {
    if (e.join("|").length > this.MAX_INT_PARAMS_STORAGE_LENGTH)
      throw this.invalid("integer parameters exceed storage limit");
    if (t.join("|").length > this.MAX_VARIABLE_IDS_STORAGE_LENGTH)
      throw this.invalid("variable IDs exceed storage limit");
    let byteArray = new ByteArray();
    byteArray.writeUTFBytes(r);
    if (byteArray.length > this.MAX_STRING_PARAM_UTF8_LENGTH)
      throw this.invalid("string parameter exceeds storage limit");
  }
  static validateIntParamTypes(e) {
    for (let t of e)
      if (typeof t != "number" || !Number.isInteger(t) || t < -2147483648 || t > 2147483647)
        throw this.invalid("integer parameters must contain only integers");
  }
  static validateVariableIdTypes(e) {
    for (let t of e)
      if (typeof t != "string" || t.length === 0) throw this.invalid("variable IDs must contain nonempty Strings");
  }
  static requireArray(e, t) {
    if (e == null) throw this.invalid(`missing ${t}`);
  }
  static hasLength(e, t, r) {
    return e != null && e.length >= t && e.length <= r;
  }
  static isNullVariableId(e) {
    return e === VariableLeaderboardConfig.NULL_VARIABLE_ID || e === WiredVariable.NO_VARIABLE_ID;
  }
  static canonicalizeNullVariableId(e) {
    return this.isNullVariableId(e) ? VariableLeaderboardConfig.NULL_VARIABLE_ID : e;
  }
  static isPopulatedVariableId(e) {
    return e != null && e.length > 0 && !this.isNullVariableId(e);
  }
  static isCanonicalUnsignedDecimal(e) {
    if (e == null || e.length === 0 || (e.length > 1 && e.charAt(0) === "0")) return false;
    for (let i = 0; i < e.length; i++) {
      let r = e.charCodeAt(i);
      if (r < 48 || r > 57) return false;
    }
    return true;
  }
  static compareSerializedIds(e, t) {
    return e < t ? -1 : e > t ? 1 : 0;
  }
  static invalid(e) {
    return new ArgumentError(`Invalid variable leaderboard configuration: ${e}`);
  }
};
