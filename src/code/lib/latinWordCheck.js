var latinWordCheck = { startCheck: latinWordStartCheck, endCheck: latinWordEndCheck };
function getTokenContextParams(i, e) {
  var t = i.map(function (r) {
    return r.activeState.value;
  });
  return new ContextParams(t, e || 0);
}
__name(getTokenContextParams, "getContextParams$1");
function latinLigature(i) {
  var e = this;
  var t = "latn";
  var rangeTokens = this.tokenizer.getRangeTokens(i);
  var a = getTokenContextParams(rangeTokens);
  a.context.forEach(function (s, o) {
    a.setCurrentIndex(o);
    var d = e.query.lookupFeature({ tag: "liga", script: t, contextParams: a });
    if (d.length) {
      d.forEach(function (c) {
        return applySubstitution(c, rangeTokens, o);
      });
      a = getTokenContextParams(rangeTokens);
    }
  });
}
__name(latinLigature, "latinLigature");
function Bidi(i) {
  this.baseDir = i || "ltr";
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
function registerContextChecker(i) {
  var e = this.contextChecks[i + "Check"];
  return this.tokenizer.registerContextChecker(i, e.startCheck, e.endCheck);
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
  var i = this;
  var contextRanges = this.tokenizer.getContextRanges("arabicSentence");
  contextRanges.forEach(function (t) {
    var rangeTokens = i.tokenizer.getRangeTokens(t);
    i.tokenizer.replaceRange(t.startIndex, t.endOffset, rangeTokens.reverse());
  });
}
__name(reverseArabicSentences, "reverseArabicSentences");
Bidi.prototype.registerFeatures = function (i, e) {
  var t = this;
  var r = e.filter(function (tag) {
    return t.query.supports({ script: i, tag });
  });
  if (this.featuresTags.hasOwnProperty(i)) {
    this.featuresTags[i] = this.featuresTags[i].concat(r);
  } else {
    this.featuresTags[i] = r;
  }
};
Bidi.prototype.applyFeatures = function (i, e) {
  if (!i) throw new Error("No valid font was provided to apply features");
  if (!this.query) {
    this.query = new FeatureQuery(i);
  }
  for (var t = 0; t < e.length; t++) {
    var r = e[t];
    if (this.query.supports({ script: r.script })) {
      this.registerFeatures(r.script, r.tags);
    }
  }
};
Bidi.prototype.registerModifier = function (i, e, t) {
  this.tokenizer.registerModifier(i, e, t);
};
function checkGlyphIndexStatus() {
  if (this.tokenizer.registeredModifiers.indexOf("glyphIndex") === -1)
    throw new Error("glyphIndex modifier is required to apply arabic presentation features.");
}
__name(checkGlyphIndexStatus, "checkGlyphIndexStatus");
function applyArabicPresentationForms() {
  var i = this;
  var e = "arab";
  if (this.featuresTags.hasOwnProperty(e)) {
    checkGlyphIndexStatus.call(this);
    var contextRanges = this.tokenizer.getContextRanges("arabicWord");
    contextRanges.forEach(function (r) {
      arabicPresentationForms.call(i, r);
    });
  }
}
__name(applyArabicPresentationForms, "applyArabicPresentationForms");
function applyArabicRequireLigatures() {
  var i = this;
  var e = "arab";
  if (this.featuresTags.hasOwnProperty(e)) {
    var t = this.featuresTags[e];
    if (t.indexOf("rlig") !== -1) {
      checkGlyphIndexStatus.call(this);
      var contextRanges = this.tokenizer.getContextRanges("arabicWord");
      contextRanges.forEach(function (a) {
        arabicRequiredLigatures.call(i, a);
      });
    }
  }
}
__name(applyArabicRequireLigatures, "applyArabicRequireLigatures");
function applyLatinLigatures() {
  var i = this;
  var e = "latn";
  if (this.featuresTags.hasOwnProperty(e)) {
    var t = this.featuresTags[e];
    if (t.indexOf("liga") !== -1) {
      checkGlyphIndexStatus.call(this);
      var contextRanges = this.tokenizer.getContextRanges("latinWord");
      contextRanges.forEach(function (a) {
        latinLigature.call(i, a);
      });
    }
  }
}
__name(applyLatinLigatures, "applyLatinLigatures");
Bidi.prototype.checkContextReady = function (i) {
  return !!this.tokenizer.getContext(i);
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
Bidi.prototype.processText = function (i) {
  if (!this.text || this.text !== i) {
    this.setText(i);
    tokenizeText.call(this);
    this.applyFeaturesToContexts();
  }
};
Bidi.prototype.getBidiText = function (i) {
  this.processText(i);
  return this.tokenizer.getText();
};
Bidi.prototype.getTextGlyphs = function (i) {
  this.processText(i);
  for (var e = [], t = 0; t < this.tokenizer.tokens.length; t++) {
    var r = this.tokenizer.tokens[t];
    if (!r.state.deleted) {
      var a = r.activeState.value;
      e.push(Array.isArray(a) ? a[0] : a);
    }
  }
  return e;
};
function Font(i) {
  i = i || {};
  i.tables = i.tables || {};
  if (!i.empty) {
    checkArgument(i.familyName, "When creating a new Font object, familyName is required.");
    checkArgument(i.styleName, "When creating a new Font object, styleName is required.");
    checkArgument(i.unitsPerEm, "When creating a new Font object, unitsPerEm is required.");
    checkArgument(i.ascender, "When creating a new Font object, ascender is required.");
    checkArgument(i.descender <= 0, "When creating a new Font object, negative descender value is required.");
    this.names = {
      fontFamily: { en: i.familyName || " " },
      fontSubfamily: { en: i.styleName || " " },
      fullName: { en: i.fullName || i.familyName + " " + i.styleName },
      postScriptName: { en: i.postScriptName || (i.familyName + i.styleName).replace(/\s/g, "") },
      designer: { en: i.designer || " " },
      designerURL: { en: i.designerURL || " " },
      manufacturer: { en: i.manufacturer || " " },
      manufacturerURL: { en: i.manufacturerURL || " " },
      license: { en: i.license || " " },
      licenseURL: { en: i.licenseURL || " " },
      version: { en: i.version || "Version 0.1" },
      description: { en: i.description || " " },
      copyright: { en: i.copyright || " " },
      trademark: { en: i.trademark || " " },
    };
    this.unitsPerEm = i.unitsPerEm || 1e3;
    this.ascender = i.ascender;
    this.descender = i.descender;
    this.createdTimestamp = i.createdTimestamp;
    this.tables = Object.assign(i.tables, {
      os2: Object.assign(
        {
          usWeightClass: i.weightClass || this.usWeightClasses.MEDIUM,
          usWidthClass: i.widthClass || this.usWidthClasses.MEDIUM,
          fsSelection: i.fsSelection || this.fsSelectionValues.REGULAR,
        },
        i.tables.os2,
      ),
    });
  }
  this.supported = true;
  this.glyphs = new glyphset.GlyphSet(this, i.glyphs || []);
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
Font.prototype.hasChar = function (i) {
  return this.encoding.charToGlyphIndex(i) !== null;
};
Font.prototype.charToGlyphIndex = function (i) {
  return this.encoding.charToGlyphIndex(i);
};
Font.prototype.charToGlyph = function (i) {
  var e = this.charToGlyphIndex(i);
  var t = this.glyphs.get(e);
  if (!t) {
    t = this.glyphs.get(0);
  }
  return t;
};
Font.prototype.updateFeatures = function (i) {
  return this.defaultRenderOptions.features.map(function (e) {
    return e.script === "latn"
      ? {
          script: "latn",
          tags: e.tags.filter(function (t) {
            return i[t];
          }),
        }
      : e;
  });
};
Font.prototype.stringToGlyphs = function (i, e) {
  var t = this;
  var bidi = new Bidi();
  var a = __name(function (b) {
    return t.charToGlyphIndex(b.char);
  }, "charToGlyphIndexMod");
  bidi.registerModifier("glyphIndex", null, a);
  var s = e ? this.updateFeatures(e.features) : this.defaultRenderOptions.features;
  bidi.applyFeatures(this, s);
  for (
    var textGlyphs = bidi.getTextGlyphs(i),
      length = textGlyphs.length,
      c = new Array(length),
      f = this.glyphs.get(0),
      l = 0;
    l < length;
    l += 1
  )
    c[l] = this.glyphs.get(textGlyphs[l]) || f;
  return c;
};
Font.prototype.nameToGlyphIndex = function (i) {
  return this.glyphNames.nameToGlyphIndex(i);
};
Font.prototype.nameToGlyph = function (i) {
  var e = this.nameToGlyphIndex(i);
  var t = this.glyphs.get(e);
  if (!t) {
    t = this.glyphs.get(0);
  }
  return t;
};
Font.prototype.glyphIndexToName = function (i) {
  return this.glyphNames.glyphIndexToName ? this.glyphNames.glyphIndexToName(i) : "";
};
Font.prototype.getKerningValue = function (i, e) {
  i = i.index || i;
  e = e.index || e;
  var defaultKerningTables = this.position.defaultKerningTables;
  return defaultKerningTables
    ? this.position.getKerningValue(defaultKerningTables, i, e)
    : this.kerningPairs[i + "," + e] || 0;
};
Font.prototype.defaultRenderOptions = {
  kerning: true,
  features: [
    { script: "arab", tags: ["init", "medi", "fina", "rlig"] },
    { script: "latn", tags: ["liga", "rlig"] },
  ],
};
Font.prototype.forEachGlyph = function (i, e, t, r, a, s) {
  e = e !== void 0 ? e : 0;
  t = t !== void 0 ? t : 0;
  r = r !== void 0 ? r : 72;
  a = Object.assign({}, this.defaultRenderOptions, a);
  var o = (1 / this.unitsPerEm) * r;
  var d = this.stringToGlyphs(i, a);
  var c;
  if (a.kerning) {
    var script = a.script || this.position.getDefaultScriptName();
    c = this.position.getKerningTables(script, a.language);
  }
  for (var l = 0; l < d.length; l += 1) {
    var b = d[l];
    s.call(this, b, e, t, r, a);
    if (b.advanceWidth) {
      e += b.advanceWidth * o;
    }
    if (a.kerning && l < d.length - 1) {
      var _ = c ? this.position.getKerningValue(c, b.index, d[l + 1].index) : this.getKerningValue(b, d[l + 1]);
      e += _ * o;
    }
    if (a.letterSpacing) {
      e += a.letterSpacing * r;
    } else {
      if (a.tracking) {
        e += (a.tracking / 1e3) * r;
      }
    }
  }
  return e;
};
Font.prototype.getPath = function (i, e, t, r, a) {
  var path = new Path();
  this.forEachGlyph(i, e, t, r, a, function (o, d, c, f) {
    var path2 = o.getPath(d, c, f, a, this);
    path.extend(path2);
  });
  return path;
};
Font.prototype.getPaths = function (i, e, t, r, a) {
  var s = [];
  this.forEachGlyph(i, e, t, r, a, function (o, d, c, f) {
    var path = o.getPath(d, c, f, a, this);
    s.push(path);
  });
  return s;
};
Font.prototype.getAdvanceWidth = function (i, e, t) {
  return this.forEachGlyph(i, 0, 0, e, t, function () {});
};
Font.prototype.draw = function (i, e, t, r, a, s) {
  this.getPath(e, t, r, a, s).draw(i);
};
Font.prototype.drawPoints = function (i, e, t, r, a, s) {
  this.forEachGlyph(e, t, r, a, s, function (o, d, c, f) {
    o.drawPoints(i, d, c, f);
  });
};
Font.prototype.drawMetrics = function (i, e, t, r, a, s) {
  this.forEachGlyph(e, t, r, a, s, function (o, d, c, f) {
    o.drawMetrics(i, d, c, f);
  });
};
Font.prototype.getEnglishName = function (i) {
  var e = this.names[i];
  if (e) return e.en;
};
Font.prototype.validate = function () {
  var i = this;
  function e(r, a) {}
  __name(e, "assert");
  function t(r) {
    var englishName = i.getEnglishName(r);
    if (englishName) {
      englishName.trim().length > 0;
    }
  }
  __name(t, "assertNamePresent");
  t("fontFamily");
  t("weightName");
  t("manufacturer");
  t("copyright");
  t("version");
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
    var i = this.toTables(),
      e = i.encode(),
      arrayBuffer = new ArrayBuffer(e.length),
      uint8Array = new Uint8Array(arrayBuffer),
      a = 0;
    a < e.length;
    a++
  )
    uint8Array[a] = e[a];
  return arrayBuffer;
};
Font.prototype.download = function (i) {
  var englishName = this.getEnglishName("fontFamily");
  var englishName2 = this.getEnglishName("fontSubfamily");
  i = i || englishName.replace(/\s/g, "") + "-" + englishName2 + ".otf";
  var r = this.toArrayBuffer();
  if (isBrowser()) {
    if (((window.URL = window.URL || window.webkitURL), window.URL)) {
      var dataView = new DataView(r);
      var blob = new Blob([dataView], { type: "font/opentype" });
      var element = document.createElement("a");
      element.href = window.URL.createObjectURL(blob);
      element.download = i;
      var event = document.createEvent("MouseEvents");
      event.initEvent("click", true, false);
      element.dispatchEvent(event);
    } else console.warn("Font file could not be downloaded. Try using a different browser.");
  } else {
    var c = requireFs();
    var f = arrayBufferToNodeBuffer(r);
    c.writeFileSync(i, f);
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
function addName(i, e) {
  var t = JSON.stringify(i);
  var r = 256;
  for (var a in e) {
    var s = parseInt(a);
    if (!(!s || s < 256)) {
      if (JSON.stringify(e[a]) === t) return s;
      if (r <= s) {
        r = s + 1;
      }
    }
  }
  e[r] = i;
  return r;
}
__name(addName, "addName");
function makeFvarAxis(i, e, t) {
  var r = addName(e.name, t);
  return [
    { name: "tag_" + i, type: "TAG", value: e.tag },
    { name: "minValue_" + i, type: "FIXED", value: e.minValue << 16 },
    { name: "defaultValue_" + i, type: "FIXED", value: e.defaultValue << 16 },
    { name: "maxValue_" + i, type: "FIXED", value: e.maxValue << 16 },
    { name: "flags_" + i, type: "USHORT", value: 0 },
    { name: "nameID_" + i, type: "USHORT", value: r },
  ];
}
__name(makeFvarAxis, "makeFvarAxis");
function parseFvarAxis(i, e, t) {
  var r = {};
  var a = new opentypeParse.Parser(i, e);
  r.tag = a.parseTag();
  r.minValue = a.parseFixed();
  r.defaultValue = a.parseFixed();
  r.maxValue = a.parseFixed();
  a.skip("uShort", 1);
  r.name = t[a.parseUShort()] || {};
  return r;
}
__name(parseFvarAxis, "parseFvarAxis");
function makeFvarInstance(i, e, t, r) {
  for (
    var a = addName(e.name, r),
      s = [
        { name: "nameID_" + i, type: "USHORT", value: a },
        { name: "flags_" + i, type: "USHORT", value: 0 },
      ],
      o = 0;
    o < t.length;
    ++o
  ) {
    var d = t[o].tag;
    s.push({ name: "axis_" + i + " " + d, type: "FIXED", value: e.coordinates[d] << 16 });
  }
  return s;
}
__name(makeFvarInstance, "makeFvarInstance");
function parseFvarInstance(i, e, t, r) {
  var a = {};
  var s = new opentypeParse.Parser(i, e);
  a.name = r[s.parseUShort()] || {};
  s.skip("uShort", 1);
  a.coordinates = {};
  for (var o = 0; o < t.length; ++o) a.coordinates[t[o].tag] = s.parseFixed();
  return a;
}
__name(parseFvarInstance, "parseFvarInstance");
function makeFvarTable(i, e) {
  var t = new table.Table("fvar", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "offsetToData", type: "USHORT", value: 0 },
    { name: "countSizePairs", type: "USHORT", value: 2 },
    { name: "axisCount", type: "USHORT", value: i.axes.length },
    { name: "axisSize", type: "USHORT", value: 20 },
    { name: "instanceCount", type: "USHORT", value: i.instances.length },
    { name: "instanceSize", type: "USHORT", value: 4 + i.axes.length * 4 },
  ]);
  t.offsetToData = t.sizeOf();
  for (var r = 0; r < i.axes.length; r++) t.fields = t.fields.concat(makeFvarAxis(r, i.axes[r], e));
  for (var a = 0; a < i.instances.length; a++)
    t.fields = t.fields.concat(makeFvarInstance(a, i.instances[a], i.axes, e));
  return t;
}
__name(makeFvarTable, "makeFvarTable");
function parseFvarTable(i, e, t) {
  var r = new opentypeParse.Parser(i, e);
  var a = r.parseULong();
  check.argument(a === 65536, "Unsupported fvar table version.");
  var s = r.parseOffset16();
  r.skip("uShort", 1);
  for (
    var o = r.parseUShort(), d = r.parseUShort(), c = r.parseUShort(), f = r.parseUShort(), l = [], b = 0;
    b < o;
    b++
  )
    l.push(parseFvarAxis(i, e + s + b * d, t));
  for (var _ = [], u = e + s + o * d, p = 0; p < c; p++) _.push(parseFvarInstance(i, u + p * f, l, t));
  return { axes: l, instances: _ };
}
__name(parseFvarTable, "parseFvarTable");
