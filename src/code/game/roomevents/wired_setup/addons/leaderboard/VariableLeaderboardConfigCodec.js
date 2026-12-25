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
  static COLUMN_WIDTHS_START_INDEX = 14;
  static MIN_PUBLISHED_INT_PARAM_COUNT = 14;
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
  static decodeParams(intParams, variableIds, stringParam) {
    let codec = VariableLeaderboardConfigCodec;
    codec.requireArray(intParams, "integer parameters");
    codec.requireArray(variableIds, "variable IDs");
    if (stringParam == null) throw codec.invalid("missing string parameter");
    codec.validateIntParamTypes(intParams);
    codec.validateVariableIdTypes(variableIds);
    codec.validateStorageLengths(intParams, variableIds, stringParam);
    if (stringParam.length === 0) return codec.decodeUnpublished();
    if (intParams.length < codec.MIN_PUBLISHED_INT_PARAM_COUNT)
      throw codec.invalid(`expected at least ${codec.MIN_PUBLISHED_INT_PARAM_COUNT} integer parameters`);
    if (variableIds.length < codec.VARIABLE_ID_COUNT)
      throw codec.invalid(`expected at least ${codec.VARIABLE_ID_COUNT} variable IDs`);
    let sortMode = intParams[0];
    codec.validateSortMode(sortMode);
    let columnCount = intParams[1];
    if (columnCount < 1 || columnCount > codec.MAX_COLUMNS) throw codec.invalid("invalid column count");
    let strings = codec.decodeStrings(stringParam);
    let columns = [];
    for (let i = 0; i < columnCount; i++) {
      let columnType = intParams[2 + i];
      codec.validateColumnType(columnType);
      if (columnType === VariableLeaderboardColumnType.UNUSED) throw codec.invalid("active column cannot be unused");
      let width =
        codec.COLUMN_WIDTHS_START_INDEX + i < intParams.length
          ? intParams[codec.COLUMN_WIDTHS_START_INDEX + i]
          : VariableLeaderboardColumnData.defaultWidth(columnType);
      if (!VariableLeaderboardColumnData.isValidWidth(width)) {
        width = VariableLeaderboardColumnData.defaultWidth(columnType);
      }
      columns.push(new VariableLeaderboardColumnData(columnType, strings[2 + i], width));
    }
    let filterEnabled = codec.decodeBoolean(intParams[6], "filter enabled");
    let comparisonEnabled = filterEnabled && codec.decodeBoolean(intParams[7], "comparison enabled");
    let operandKind = comparisonEnabled ? intParams[8] : VariableLeaderboardConfig.OPERAND_LITERAL;
    if (comparisonEnabled) {
      codec.validateOperandKind(operandKind);
    }
    let overrideCount = intParams[9];
    if (overrideCount < 0 || overrideCount > codec.MAX_DISPLAY_OVERRIDES)
      throw codec.invalid("invalid display override count");
    let filterVariableId = filterEnabled
      ? codec.canonicalizeNullVariableId(variableIds[0])
      : VariableLeaderboardConfig.NULL_VARIABLE_ID;
    if (filterEnabled && codec.isNullVariableId(filterVariableId))
      throw codec.invalid("enabled filter requires a variable ID");
    let globalOperandVariableId = VariableLeaderboardConfig.NULL_VARIABLE_ID;
    let literal = "";
    if (comparisonEnabled) {
      if (operandKind === VariableLeaderboardConfig.OPERAND_LITERAL) {
        literal = strings[6];
        if (!codec.isCanonicalSignedLong(literal))
          throw codec.invalid("literal comparison must contain a canonical signed 64-bit literal");
      } else if (
        ((globalOperandVariableId = codec.canonicalizeNullVariableId(variableIds[1])),
        codec.isNullVariableId(globalOperandVariableId))
      )
        throw codec.invalid("global comparison requires a variable ID");
    }
    let displayOverrides = Object.create(null);
    for (let i = 0; i < overrideCount; i++) {
      let variableId = variableIds[2 + i];
      let displayName = strings[7 + i];
      if (codec.isNullVariableId(variableId) || displayName.length === 0)
        throw codec.invalid("populated display override must have an ID and name");
      if (Object.prototype.hasOwnProperty.call(displayOverrides, variableId))
        throw codec.invalid("duplicate display override ID");
      displayOverrides[variableId] = displayName;
    }
    let variableLeaderboardConfig = new VariableLeaderboardConfig(
      strings[0],
      strings[1],
      columns,
      sortMode,
      filterEnabled,
      filterVariableId,
      comparisonEnabled,
      operandKind,
      globalOperandVariableId,
      literal,
      displayOverrides,
      new VariableLeaderboardLocationData(intParams[10], intParams[11], intParams[12], intParams[13]),
      intParams[18],
    );
    codec.validate(variableLeaderboardConfig);
    return variableLeaderboardConfig;
  }
  static encode(variableLeaderboardConfig) {
    let codec = VariableLeaderboardConfigCodec;
    codec.validate(variableLeaderboardConfig);
    let columns = variableLeaderboardConfig.columns;
    let displayOverrideIds = variableLeaderboardConfig.displayOverrideIds;
    let intParams = [variableLeaderboardConfig.sortMode, columns.length | 0];
    for (let i = 0; i < codec.MAX_COLUMNS; i++)
      intParams.push(i < columns.length ? columns[i].type : VariableLeaderboardColumnType.UNUSED);
    intParams.push(
      variableLeaderboardConfig.filterEnabled ? 1 : 0,
      variableLeaderboardConfig.comparisonEnabled ? 1 : 0,
      variableLeaderboardConfig.operandKind,
      displayOverrideIds.length | 0,
      variableLeaderboardConfig.location.tileX,
      variableLeaderboardConfig.location.tileY,
      variableLeaderboardConfig.location.offsetX,
      variableLeaderboardConfig.location.altitude,
    );
    for (let i = 0; i < codec.MAX_COLUMNS; i++)
      intParams.push(i < columns.length ? columns[i].width : VariableLeaderboardColumnData.WIDTH_SMALL);
    intParams.push(variableLeaderboardConfig.pageSizeOption);
    let variableIds = [
      codec.canonicalizeNullVariableId(variableLeaderboardConfig.filterVariableId),
      codec.canonicalizeNullVariableId(variableLeaderboardConfig.globalOperandVariableId),
      ...displayOverrideIds,
    ];
    for (; variableIds.length < codec.VARIABLE_ID_COUNT;) variableIds.push(VariableLeaderboardConfig.NULL_VARIABLE_ID);
    let strings = [variableLeaderboardConfig.title, variableLeaderboardConfig.description];
    for (let i = 0; i < codec.MAX_COLUMNS; i++) strings.push(i < columns.length ? columns[i].label : "");
    strings.push(variableLeaderboardConfig.literal);
    for (let overrideId of displayOverrideIds) strings.push(variableLeaderboardConfig.displayOverrideFor(overrideId));
    for (; strings.length < codec.STRING_FIELD_COUNT;) strings.push("");
    let stringParam = codec.encodeStrings(strings);
    codec.validateStorageLengths(intParams, variableIds, stringParam);
    return { intParams, variableIds, stringParam };
  }
  static validate(variableLeaderboardConfig) {
    let codec = VariableLeaderboardConfigCodec;
    if (variableLeaderboardConfig == null) throw codec.invalid("missing configuration");
    if (!codec.hasLength(variableLeaderboardConfig.title, codec.MIN_TITLE_LENGTH, codec.MAX_TITLE_LENGTH))
      throw codec.invalid("invalid title length");
    if (!codec.hasLength(variableLeaderboardConfig.description, 0, codec.MAX_DESCRIPTION_LENGTH))
      throw codec.invalid("invalid description length");
    codec.validateSortMode(variableLeaderboardConfig.sortMode);
    if (
      variableLeaderboardConfig.pageSizeOption < 0 ||
      variableLeaderboardConfig.pageSizeOption >= VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.length
    )
      throw codec.invalid("invalid page size option");
    codec.validateOperandKind(variableLeaderboardConfig.operandKind);
    let columns = variableLeaderboardConfig.columns;
    if (columns.length < 1 || columns.length > codec.MAX_COLUMNS) throw codec.invalid("invalid column count");
    if (columns[0] == null || columns[0].type !== VariableLeaderboardColumnType.USERNAME)
      throw codec.invalid("first column must be Username");
    let seenTypes = new Set();
    for (let column of columns) {
      if (column == null) throw codec.invalid("missing column");
      codec.validateColumnType(column.type);
      if (column.type === VariableLeaderboardColumnType.UNUSED) throw codec.invalid("active column cannot be unused");
      if (seenTypes.has(column.type)) throw codec.invalid("duplicate column type");
      seenTypes.add(column.type);
      if (!codec.hasLength(column.label, codec.MIN_COLUMN_LABEL_LENGTH, codec.MAX_COLUMN_LABEL_LENGTH))
        throw codec.invalid("invalid column label length");
      if (!VariableLeaderboardColumnData.isValidWidth(column.width)) throw codec.invalid("invalid column width");
    }
    codec.validateConditionalFields(variableLeaderboardConfig);
    let displayOverrideIds = variableLeaderboardConfig.displayOverrideIds;
    if (displayOverrideIds.length > codec.MAX_DISPLAY_OVERRIDES) throw codec.invalid("too many display overrides");
    for (let variableId of displayOverrideIds) {
      if (codec.isNullVariableId(variableId)) throw codec.invalid("display override requires a variable ID");
      if (
        !codec.hasLength(
          variableLeaderboardConfig.displayOverrideFor(variableId),
          codec.MIN_OVERRIDE_LENGTH,
          codec.MAX_OVERRIDE_LENGTH,
        )
      )
        throw codec.invalid("invalid display override length");
    }
    if (variableLeaderboardConfig.location == null) throw codec.invalid("missing location");
    if (
      variableLeaderboardConfig.location.offsetX < codec.MIN_OFFSET_X ||
      variableLeaderboardConfig.location.offsetX > codec.MAX_OFFSET_X
    )
      throw codec.invalid("offsetX must be between -32 and 32");
  }
  static isCanonicalSignedLong(value) {
    if (value == null || value.length === 0) return false;
    let negative = value.charAt(0) === "-";
    let digits = negative ? value.substring(1) : value;
    if (!this.isCanonicalUnsignedDecimal(digits) || (negative && digits === "0")) return false;
    let limit = negative ? this.MIN_SIGNED_LONG_MAGNITUDE : this.MAX_SIGNED_LONG;
    return digits.length !== limit.length
      ? digits.length < limit.length
      : this.compareSerializedIds(digits, limit) <= 0;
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
  static decodeStrings(stringParam) {
    let fields = stringParam.split("	");
    return Array.from({ length: this.STRING_FIELD_COUNT }, (_field, index) =>
      index < fields.length ? String(fields[index]) : "",
    );
  }
  static encodeStrings(strings) {
    if (strings == null || strings.length !== this.STRING_FIELD_COUNT)
      throw this.invalid("incorrect string field count");
    return strings.join("	");
  }
  static validateSortMode(sortMode) {
    switch (sortMode | 0) {
      case VariableLeaderboardSortMode.HIGHEST_VALUE:
      case VariableLeaderboardSortMode.LOWEST_VALUE:
      case VariableLeaderboardSortMode.OLDEST_CREATION:
      case VariableLeaderboardSortMode.LATEST_CREATION:
      case VariableLeaderboardSortMode.OLDEST_UPDATE:
      case VariableLeaderboardSortMode.LATEST_UPDATE:
        return;
      default:
        throw this.invalid(`unknown sort mode ${sortMode | 0}`);
    }
  }
  static validateColumnType(columnType) {
    switch (columnType | 0) {
      case VariableLeaderboardColumnType.UNUSED:
      case VariableLeaderboardColumnType.USERNAME:
      case VariableLeaderboardColumnType.VALUE:
      case VariableLeaderboardColumnType.LAST_UPDATE:
      case VariableLeaderboardColumnType.CREATION:
      case VariableLeaderboardColumnType.LEVEL:
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return;
      default:
        throw this.invalid(`unknown column type ${columnType | 0}`);
    }
  }
  static validateOperandKind(operandKind) {
    operandKind |= 0;
    if (
      operandKind !== VariableLeaderboardConfig.OPERAND_LITERAL &&
      operandKind !== VariableLeaderboardConfig.OPERAND_VARIABLE
    )
      throw this.invalid(`unknown operand kind ${operandKind}`);
  }
  static decodeBoolean(value, fieldName) {
    value |= 0;
    if (value === 0) return false;
    if (value === 1) return true;
    throw this.invalid(`${fieldName} must be zero or one`);
  }
  static validateStorageLengths(intParams, variableIds, stringParam) {
    if (intParams.join("|").length > this.MAX_INT_PARAMS_STORAGE_LENGTH)
      throw this.invalid("integer parameters exceed storage limit");
    if (variableIds.join("|").length > this.MAX_VARIABLE_IDS_STORAGE_LENGTH)
      throw this.invalid("variable IDs exceed storage limit");
    let byteArray = new ByteArray();
    byteArray.writeUTFBytes(stringParam);
    if (byteArray.length > this.MAX_STRING_PARAM_UTF8_LENGTH)
      throw this.invalid("string parameter exceeds storage limit");
  }
  static validateIntParamTypes(intParams) {
    for (let value of intParams)
      if (typeof value != "number" || !Number.isInteger(value) || value < -2147483648 || value > 2147483647)
        throw this.invalid("integer parameters must contain only integers");
  }
  static validateVariableIdTypes(variableIds) {
    for (let variableId of variableIds)
      if (typeof variableId != "string" || variableId.length === 0)
        throw this.invalid("variable IDs must contain nonempty Strings");
  }
  static requireArray(value, description) {
    if (value == null) throw this.invalid(`missing ${description}`);
  }
  static hasLength(value, min, max) {
    return value != null && value.length >= min && value.length <= max;
  }
  static isNullVariableId(variableId) {
    return variableId === VariableLeaderboardConfig.NULL_VARIABLE_ID || variableId === WiredVariable.NO_VARIABLE_ID;
  }
  static canonicalizeNullVariableId(variableId) {
    return this.isNullVariableId(variableId) ? VariableLeaderboardConfig.NULL_VARIABLE_ID : variableId;
  }
  static isPopulatedVariableId(variableId) {
    return variableId != null && variableId.length > 0 && !this.isNullVariableId(variableId);
  }
  static isCanonicalUnsignedDecimal(value) {
    if (value == null || value.length === 0 || (value.length > 1 && value.charAt(0) === "0")) return false;
    for (let i = 0; i < value.length; i++) {
      let charCode = value.charCodeAt(i);
      if (charCode < 48 || charCode > 57) return false;
    }
    return true;
  }
  static compareSerializedIds(left, right) {
    return left < right ? -1 : left > right ? 1 : 0;
  }
  static invalid(reason) {
    return new ArgumentError(`Invalid variable leaderboard configuration: ${reason}`);
  }
};
