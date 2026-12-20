var latinWordCheck = { startCheck: latinWordStartCheck, endCheck: latinWordEndCheck };
function getTokenContextParams(tokens, index) {
  var contextValues = tokens.map(function (token) {
    return token.activeState.value;
  });
  return new ContextParams(contextValues, index || 0);
}
__name(getTokenContextParams, "getContextParams$1");
function latinLigature(range) {
  var bidi = this;
  var script = "latn";
  var rangeTokens = this.tokenizer.getRangeTokens(range);
  var contextParams = getTokenContextParams(rangeTokens);
  contextParams.context.forEach(function (contextValue, index) {
    contextParams.setCurrentIndex(index);
    var lookups = bidi.query.lookupFeature({ tag: "liga", script, contextParams });
    if (lookups.length) {
      lookups.forEach(function (lookup) {
        return applySubstitution(lookup, rangeTokens, index);
      });
      contextParams = getTokenContextParams(rangeTokens);
    }
  });
}
__name(latinLigature, "latinLigature");
function Bidi(baseDir) {
  this.baseDir = baseDir || "ltr";
  this.tokenizer = new Tokenizer();
  this.featuresTags = {};
}
__name(Bidi, "Bidi");
Bidi.prototype.setText = function (text) {
  this.text = text;
};
Bidi.prototype.contextChecks = {
  latinWordCheck: latinWordCheck,
  arabicWordCheck: arabicWordCheck,
  arabicSentenceCheck: arabicSentenceCheck,
};
function registerContextChecker(name) {
  var checker = this.contextChecks[name + "Check"];
  return this.tokenizer.registerContextChecker(name, checker.startCheck, checker.endCheck);
}
__name(registerContextChecker, "registerContextChecker");
function tokenizeText() {
  registerContextChecker.call(this, "latinWord");
  registerContextChecker.call(this, "arabicWord");
  registerContextChecker.call(this, "arabicSentence");
  return this.tokenizer.tokenize(this.text);
}
__name(tokenizeText, "tokenizeText");
function reverseArabicSentences() {
  var bidi = this;
  var contextRanges = this.tokenizer.getContextRanges("arabicSentence");
  contextRanges.forEach(function (range) {
    var rangeTokens = bidi.tokenizer.getRangeTokens(range);
    bidi.tokenizer.replaceRange(range.startIndex, range.endOffset, rangeTokens.reverse());
  });
}
__name(reverseArabicSentences, "reverseArabicSentences");
Bidi.prototype.registerFeatures = function (script, tags) {
  var bidi = this;
  var supportedTags = tags.filter(function (tag) {
    return bidi.query.supports({ script, tag });
  });
  if (this.featuresTags.hasOwnProperty(script)) {
    this.featuresTags[script] = this.featuresTags[script].concat(supportedTags);
  } else {
    this.featuresTags[script] = supportedTags;
  }
};
Bidi.prototype.applyFeatures = function (font, features) {
  if (!font) throw new Error("No valid font was provided to apply features");
  if (!this.query) {
    this.query = new FeatureQuery(font);
  }
  for (var index = 0; index < features.length; index++) {
    var feature = features[index];
    if (this.query.supports({ script: feature.script })) {
      this.registerFeatures(feature.script, feature.tags);
    }
  }
};
Bidi.prototype.registerModifier = function (modifierId, condition, modifier) {
  this.tokenizer.registerModifier(modifierId, condition, modifier);
};
function checkGlyphIndexStatus() {
  if (this.tokenizer.registeredModifiers.indexOf("glyphIndex") === -1)
    throw new Error("glyphIndex modifier is required to apply arabic presentation features.");
}
__name(checkGlyphIndexStatus, "checkGlyphIndexStatus");
function applyArabicPresentationForms() {
  var bidi = this;
  var script = "arab";
  if (this.featuresTags.hasOwnProperty(script)) {
    checkGlyphIndexStatus.call(this);
    var contextRanges = this.tokenizer.getContextRanges("arabicWord");
    contextRanges.forEach(function (range) {
      arabicPresentationForms.call(bidi, range);
    });
  }
}
__name(applyArabicPresentationForms, "applyArabicPresentationForms");
function applyArabicRequireLigatures() {
  var bidi = this;
  var script = "arab";
  if (this.featuresTags.hasOwnProperty(script)) {
    var tags = this.featuresTags[script];
    if (tags.indexOf("rlig") !== -1) {
      checkGlyphIndexStatus.call(this);
      var contextRanges = this.tokenizer.getContextRanges("arabicWord");
      contextRanges.forEach(function (range) {
        arabicRequiredLigatures.call(bidi, range);
      });
    }
  }
}
__name(applyArabicRequireLigatures, "applyArabicRequireLigatures");
function applyLatinLigatures() {
  var bidi = this;
  var script = "latn";
  if (this.featuresTags.hasOwnProperty(script)) {
    var tags = this.featuresTags[script];
    if (tags.indexOf("liga") !== -1) {
      checkGlyphIndexStatus.call(this);
      var contextRanges = this.tokenizer.getContextRanges("latinWord");
      contextRanges.forEach(function (range) {
        latinLigature.call(bidi, range);
      });
    }
  }
}
__name(applyLatinLigatures, "applyLatinLigatures");
Bidi.prototype.checkContextReady = function (contextName) {
  return !!this.tokenizer.getContext(contextName);
};
Bidi.prototype.applyFeaturesToContexts = function () {
  if (this.checkContextReady("arabicWord")) {
    applyArabicPresentationForms.call(this);
    applyArabicRequireLigatures.call(this);
  }
  if (this.checkContextReady("latinWord")) {
    applyLatinLigatures.call(this);
  }
  if (this.checkContextReady("arabicSentence")) {
    reverseArabicSentences.call(this);
  }
};
Bidi.prototype.processText = function (text) {
  if (!this.text || this.text !== text) {
    this.setText(text);
    tokenizeText.call(this);
    this.applyFeaturesToContexts();
  }
};
Bidi.prototype.getBidiText = function (text) {
  this.processText(text);
  return this.tokenizer.getText();
};
Bidi.prototype.getTextGlyphs = function (text) {
  this.processText(text);
  for (var glyphs = [], index = 0; index < this.tokenizer.tokens.length; index++) {
    var token = this.tokenizer.tokens[index];
    if (!token.state.deleted) {
      var value = token.activeState.value;
      glyphs.push(Array.isArray(value) ? value[0] : value);
    }
  }
  return glyphs;
};
function Font(options) {
  options = options || {};
  options.tables = options.tables || {};
  if (!options.empty) {
    checkArgument(options.familyName, "When creating a new Font object, familyName is required.");
    checkArgument(options.styleName, "When creating a new Font object, styleName is required.");
    checkArgument(options.unitsPerEm, "When creating a new Font object, unitsPerEm is required.");
    checkArgument(options.ascender, "When creating a new Font object, ascender is required.");
    checkArgument(options.descender <= 0, "When creating a new Font object, negative descender value is required.");
    this.names = {
      fontFamily: { en: options.familyName || " " },
      fontSubfamily: { en: options.styleName || " " },
      fullName: { en: options.fullName || options.familyName + " " + options.styleName },
      postScriptName: { en: options.postScriptName || (options.familyName + options.styleName).replace(/\s/g, "") },
      designer: { en: options.designer || " " },
      designerURL: { en: options.designerURL || " " },
      manufacturer: { en: options.manufacturer || " " },
      manufacturerURL: { en: options.manufacturerURL || " " },
      license: { en: options.license || " " },
      licenseURL: { en: options.licenseURL || " " },
      version: { en: options.version || "Version 0.1" },
      description: { en: options.description || " " },
      copyright: { en: options.copyright || " " },
      trademark: { en: options.trademark || " " },
    };
    this.unitsPerEm = options.unitsPerEm || 1e3;
    this.ascender = options.ascender;
    this.descender = options.descender;
    this.createdTimestamp = options.createdTimestamp;
    this.tables = Object.assign(options.tables, {
      os2: Object.assign(
        {
          usWeightClass: options.weightClass || this.usWeightClasses.MEDIUM,
          usWidthClass: options.widthClass || this.usWidthClasses.MEDIUM,
          fsSelection: options.fsSelection || this.fsSelectionValues.REGULAR,
        },
        options.tables.os2,
      ),
    });
  }
  this.supported = true;
  this.glyphs = new glyphset.GlyphSet(this, options.glyphs || []);
  this.encoding = new DefaultEncoding(this);
  this.position = new Position(this);
  this.substitution = new Substitution(this);
  this.tables = this.tables || {};
  this._push = null;
  this._hmtxTableData = {};
  Object.defineProperty(this, "hinting", {
    get: __name(function () {
      if (this._hinting) return this._hinting;
      if (this.outlinesFormat === "truetype") return (this._hinting = new Hinting(this));
    }, "get"),
  });
}
__name(Font, "Font");
Font.prototype.hasChar = function (character) {
  return this.encoding.charToGlyphIndex(character) !== null;
};
Font.prototype.charToGlyphIndex = function (character) {
  return this.encoding.charToGlyphIndex(character);
};
Font.prototype.charToGlyph = function (character) {
  var glyphIndex = this.charToGlyphIndex(character);
  var glyph = this.glyphs.get(glyphIndex);
  if (!glyph) {
    glyph = this.glyphs.get(0);
  }
  return glyph;
};
Font.prototype.updateFeatures = function (featureSettings) {
  return this.defaultRenderOptions.features.map(function (feature) {
    return feature.script === "latn"
      ? {
          script: "latn",
          tags: feature.tags.filter(function (tag) {
            return featureSettings[tag];
          }),
        }
      : feature;
  });
};
Font.prototype.stringToGlyphs = function (text, options) {
  var font = this;
  var bidi = new Bidi();
  var glyphIndexModifier = __name(function (token) {
    return font.charToGlyphIndex(token.char);
  }, "charToGlyphIndexMod");
  bidi.registerModifier("glyphIndex", null, glyphIndexModifier);
  var features = options ? this.updateFeatures(options.features) : this.defaultRenderOptions.features;
  bidi.applyFeatures(this, features);
  for (
    var textGlyphs = bidi.getTextGlyphs(text),
      length = textGlyphs.length,
      glyphs = new Array(length),
      notdefGlyph = this.glyphs.get(0),
      index = 0;
    index < length;
    index += 1
  )
    glyphs[index] = this.glyphs.get(textGlyphs[index]) || notdefGlyph;
  return glyphs;
};
Font.prototype.nameToGlyphIndex = function (name) {
  return this.glyphNames.nameToGlyphIndex(name);
};
Font.prototype.nameToGlyph = function (name) {
  var glyphIndex = this.nameToGlyphIndex(name);
  var glyph = this.glyphs.get(glyphIndex);
  if (!glyph) {
    glyph = this.glyphs.get(0);
  }
  return glyph;
};
Font.prototype.glyphIndexToName = function (glyphIndex) {
  return this.glyphNames.glyphIndexToName ? this.glyphNames.glyphIndexToName(glyphIndex) : "";
};
Font.prototype.getKerningValue = function (leftGlyph, rightGlyph) {
  leftGlyph = leftGlyph.index || leftGlyph;
  rightGlyph = rightGlyph.index || rightGlyph;
  var defaultKerningTables = this.position.defaultKerningTables;
  return defaultKerningTables
    ? this.position.getKerningValue(defaultKerningTables, leftGlyph, rightGlyph)
    : this.kerningPairs[leftGlyph + "," + rightGlyph] || 0;
};
Font.prototype.defaultRenderOptions = {
  kerning: true,
  features: [
    { script: "arab", tags: ["init", "medi", "fina", "rlig"] },
    { script: "latn", tags: ["liga", "rlig"] },
  ],
};
Font.prototype.forEachGlyph = function (text, x, y, fontSize, options, callback) {
  x = x !== void 0 ? x : 0;
  y = y !== void 0 ? y : 0;
  fontSize = fontSize !== void 0 ? fontSize : 72;
  options = Object.assign({}, this.defaultRenderOptions, options);
  var fontScale = (1 / this.unitsPerEm) * fontSize;
  var glyphs = this.stringToGlyphs(text, options);
  var kerningTables;
  if (options.kerning) {
    var script = options.script || this.position.getDefaultScriptName();
    kerningTables = this.position.getKerningTables(script, options.language);
  }
  for (var index = 0; index < glyphs.length; index += 1) {
    var glyph = glyphs[index];
    callback.call(this, glyph, x, y, fontSize, options);
    if (glyph.advanceWidth) {
      x += glyph.advanceWidth * fontScale;
    }
    if (options.kerning && index < glyphs.length - 1) {
      var kerningValue = kerningTables
        ? this.position.getKerningValue(kerningTables, glyph.index, glyphs[index + 1].index)
        : this.getKerningValue(glyph, glyphs[index + 1]);
      x += kerningValue * fontScale;
    }
    if (options.letterSpacing) {
      x += options.letterSpacing * fontSize;
    } else {
      if (options.tracking) {
        x += (options.tracking / 1e3) * fontSize;
      }
    }
  }
  return x;
};
Font.prototype.getPath = function (text, x, y, fontSize, options) {
  var path = new Path();
  this.forEachGlyph(text, x, y, fontSize, options, function (glyph, glyphX, glyphY, glyphFontSize) {
    var glyphPath = glyph.getPath(glyphX, glyphY, glyphFontSize, options, this);
    path.extend(glyphPath);
  });
  return path;
};
Font.prototype.getPaths = function (text, x, y, fontSize, options) {
  var paths = [];
  this.forEachGlyph(text, x, y, fontSize, options, function (glyph, glyphX, glyphY, glyphFontSize) {
    var path = glyph.getPath(glyphX, glyphY, glyphFontSize, options, this);
    paths.push(path);
  });
  return paths;
};
Font.prototype.getAdvanceWidth = function (text, fontSize, options) {
  return this.forEachGlyph(text, 0, 0, fontSize, options, function () {});
};
Font.prototype.draw = function (ctx, text, x, y, fontSize, options) {
  this.getPath(text, x, y, fontSize, options).draw(ctx);
};
Font.prototype.drawPoints = function (ctx, text, x, y, fontSize, options) {
  this.forEachGlyph(text, x, y, fontSize, options, function (glyph, glyphX, glyphY, glyphFontSize) {
    glyph.drawPoints(ctx, glyphX, glyphY, glyphFontSize);
  });
};
Font.prototype.drawMetrics = function (ctx, text, x, y, fontSize, options) {
  this.forEachGlyph(text, x, y, fontSize, options, function (glyph, glyphX, glyphY, glyphFontSize) {
    glyph.drawMetrics(ctx, glyphX, glyphY, glyphFontSize);
  });
};
Font.prototype.getEnglishName = function (name) {
  var nameEntry = this.names[name];
  if (nameEntry) return nameEntry.en;
};
Font.prototype.validate = function () {
  var font = this;
  function assert(condition, message) {}
  __name(assert, "assert");
  function assertNamePresent(name) {
    var englishName = font.getEnglishName(name);
    if (englishName) {
      englishName.trim().length > 0;
    }
  }
  __name(assertNamePresent, "assertNamePresent");
  assertNamePresent("fontFamily");
  assertNamePresent("weightName");
  assertNamePresent("manufacturer");
  assertNamePresent("copyright");
  assertNamePresent("version");
  this.unitsPerEm > 0;
};
Font.prototype.toTables = function () {
  return sfntTable.fontToTable(this);
};
Font.prototype.toBuffer = function () {
  console.warn("Font.toBuffer is deprecated. Use Font.toArrayBuffer instead.");
  return this.toArrayBuffer();
};
Font.prototype.toArrayBuffer = function () {
  for (
    var tables = this.toTables(),
      bytes = tables.encode(),
      arrayBuffer = new ArrayBuffer(bytes.length),
      uint8Array = new Uint8Array(arrayBuffer),
      index = 0;
    index < bytes.length;
    index++
  )
    uint8Array[index] = bytes[index];
  return arrayBuffer;
};
Font.prototype.download = function (fileName) {
  var englishName = this.getEnglishName("fontFamily");
  var subfamilyName = this.getEnglishName("fontSubfamily");
  fileName = fileName || englishName.replace(/\s/g, "") + "-" + subfamilyName + ".otf";
  var fontBuffer = this.toArrayBuffer();
  if (isBrowser()) {
    if (((window.URL = window.URL || window.webkitURL), window.URL)) {
      var dataView = new DataView(fontBuffer);
      var blob = new Blob([dataView], { type: "font/opentype" });
      var element = document.createElement("a");
      element.href = window.URL.createObjectURL(blob);
      element.download = fileName;
      var event = document.createEvent("MouseEvents");
      event.initEvent("click", true, false);
      element.dispatchEvent(event);
    } else console.warn("Font file could not be downloaded. Try using a different browser.");
  } else {
    var nodeFs = requireFs();
    var nodeBuffer = arrayBufferToNodeBuffer(fontBuffer);
    nodeFs.writeFileSync(fileName, nodeBuffer);
  }
};
Font.prototype.fsSelectionValues = {
  ITALIC: 1,
  UNDERSCORE: 2,
  NEGATIVE: 4,
  OUTLINED: 8,
  STRIKEOUT: 16,
  BOLD: 32,
  REGULAR: 64,
  USER_TYPO_METRICS: 128,
  WWS: 256,
  OBLIQUE: 512,
};
Font.prototype.usWidthClasses = {
  ULTRA_CONDENSED: 1,
  EXTRA_CONDENSED: 2,
  CONDENSED: 3,
  SEMI_CONDENSED: 4,
  MEDIUM: 5,
  SEMI_EXPANDED: 6,
  EXPANDED: 7,
  EXTRA_EXPANDED: 8,
  ULTRA_EXPANDED: 9,
};
Font.prototype.usWeightClasses = {
  THIN: 100,
  EXTRA_LIGHT: 200,
  LIGHT: 300,
  NORMAL: 400,
  MEDIUM: 500,
  SEMI_BOLD: 600,
  BOLD: 700,
  EXTRA_BOLD: 800,
  BLACK: 900,
};
function addName(name, names) {
  var nameJson = JSON.stringify(name);
  var nextId = 256;
  for (var key in names) {
    var nameId = parseInt(key);
    if (!(!nameId || nameId < 256)) {
      if (JSON.stringify(names[key]) === nameJson) return nameId;
      if (nextId <= nameId) {
        nextId = nameId + 1;
      }
    }
  }
  names[nextId] = name;
  return nextId;
}
__name(addName, "addName");
function makeFvarAxis(index, axis, names) {
  var nameId = addName(axis.name, names);
  return [
    { name: "tag_" + index, type: "TAG", value: axis.tag },
    { name: "minValue_" + index, type: "FIXED", value: axis.minValue << 16 },
    { name: "defaultValue_" + index, type: "FIXED", value: axis.defaultValue << 16 },
    { name: "maxValue_" + index, type: "FIXED", value: axis.maxValue << 16 },
    { name: "flags_" + index, type: "USHORT", value: 0 },
    { name: "nameID_" + index, type: "USHORT", value: nameId },
  ];
}
__name(makeFvarAxis, "makeFvarAxis");
function parseFvarAxis(data, start, names) {
  var axis = {};
  var parser = new opentypeParse.Parser(data, start);
  axis.tag = parser.parseTag();
  axis.minValue = parser.parseFixed();
  axis.defaultValue = parser.parseFixed();
  axis.maxValue = parser.parseFixed();
  parser.skip("uShort", 1);
  axis.name = names[parser.parseUShort()] || {};
  return axis;
}
__name(parseFvarAxis, "parseFvarAxis");
function makeFvarInstance(index, instance, axes, names) {
  for (
    var nameId = addName(instance.name, names),
      fields = [
        { name: "nameID_" + index, type: "USHORT", value: nameId },
        { name: "flags_" + index, type: "USHORT", value: 0 },
      ],
      axisIndex = 0;
    axisIndex < axes.length;
    ++axisIndex
  ) {
    var tag = axes[axisIndex].tag;
    fields.push({ name: "axis_" + index + " " + tag, type: "FIXED", value: instance.coordinates[tag] << 16 });
  }
  return fields;
}
__name(makeFvarInstance, "makeFvarInstance");
function parseFvarInstance(data, start, axes, names) {
  var instance = {};
  var parser = new opentypeParse.Parser(data, start);
  instance.name = names[parser.parseUShort()] || {};
  parser.skip("uShort", 1);
  instance.coordinates = {};
  for (var axisIndex = 0; axisIndex < axes.length; ++axisIndex)
    instance.coordinates[axes[axisIndex].tag] = parser.parseFixed();
  return instance;
}
__name(parseFvarInstance, "parseFvarInstance");
function makeFvarTable(fvar, names) {
  var fvarTable = new table.Table("fvar", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "offsetToData", type: "USHORT", value: 0 },
    { name: "countSizePairs", type: "USHORT", value: 2 },
    { name: "axisCount", type: "USHORT", value: fvar.axes.length },
    { name: "axisSize", type: "USHORT", value: 20 },
    { name: "instanceCount", type: "USHORT", value: fvar.instances.length },
    { name: "instanceSize", type: "USHORT", value: 4 + fvar.axes.length * 4 },
  ]);
  fvarTable.offsetToData = fvarTable.sizeOf();
  for (var axisIndex = 0; axisIndex < fvar.axes.length; axisIndex++)
    fvarTable.fields = fvarTable.fields.concat(makeFvarAxis(axisIndex, fvar.axes[axisIndex], names));
  for (var instanceIndex = 0; instanceIndex < fvar.instances.length; instanceIndex++)
    fvarTable.fields = fvarTable.fields.concat(
      makeFvarInstance(instanceIndex, fvar.instances[instanceIndex], fvar.axes, names),
    );
  return fvarTable;
}
__name(makeFvarTable, "makeFvarTable");
function parseFvarTable(data, start, names) {
  var parser = new opentypeParse.Parser(data, start);
  var version = parser.parseULong();
  check.argument(version === 65536, "Unsupported fvar table version.");
  var offsetToData = parser.parseOffset16();
  parser.skip("uShort", 1);
  for (
    var axisCount = parser.parseUShort(),
      axisSize = parser.parseUShort(),
      instanceCount = parser.parseUShort(),
      instanceSize = parser.parseUShort(),
      axes = [],
      axisIndex = 0;
    axisIndex < axisCount;
    axisIndex++
  )
    axes.push(parseFvarAxis(data, start + offsetToData + axisIndex * axisSize, names));
  for (
    var instances = [], instancesStart = start + offsetToData + axisCount * axisSize, instanceIndex = 0;
    instanceIndex < instanceCount;
    instanceIndex++
  )
    instances.push(parseFvarInstance(data, instancesStart + instanceIndex * instanceSize, axes, names));
  return { axes, instances };
}
__name(parseFvarTable, "parseFvarTable");
