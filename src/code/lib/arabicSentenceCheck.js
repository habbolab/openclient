var arabicSentenceCheck = { startCheck: arabicSentenceStartCheck, endCheck: arabicSentenceEndCheck };
function applySingleSubstitutionFormat1(feature, glyphs, index) {
  glyphs[index].setState(feature.tag, feature.substitution);
}
__name(applySingleSubstitutionFormat1, "singleSubstitutionFormat1$1");
function applySingleSubstitutionFormat2(feature, glyphs, index) {
  glyphs[index].setState(feature.tag, feature.substitution);
}
__name(applySingleSubstitutionFormat2, "singleSubstitutionFormat2$1");
function applyChainingSubstitutionFormat3(feature, glyphs, index) {
  feature.substitution.forEach(function (substitution, offset) {
    var glyph = glyphs[index + offset];
    glyph.setState(feature.tag, substitution);
  });
}
__name(applyChainingSubstitutionFormat3, "chainingSubstitutionFormat3$1");
function applyLigatureSubstitutionFormat1(feature, glyphs, index) {
  var glyph = glyphs[index];
  glyph.setState(feature.tag, feature.substitution.ligGlyph);
  for (var length = feature.substitution.components.length, i = 0; i < length; i++) {
    glyph = glyphs[index + i + 1];
    glyph.setState("deleted", true);
  }
}
__name(applyLigatureSubstitutionFormat1, "ligatureSubstitutionFormat1$1");
