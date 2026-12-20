var arabicSentenceCheck = { startCheck: arabicSentenceStartCheck, endCheck: arabicSentenceEndCheck };
function applySingleSubstitutionFormat1(i, e, t) {
  e[t].setState(i.tag, i.substitution);
}
__name(applySingleSubstitutionFormat1, "singleSubstitutionFormat1$1");
function applySingleSubstitutionFormat2(i, e, t) {
  e[t].setState(i.tag, i.substitution);
}
__name(applySingleSubstitutionFormat2, "singleSubstitutionFormat2$1");
function applyChainingSubstitutionFormat3(i, e, t) {
  i.substitution.forEach(function (r, a) {
    var s = e[t + a];
    s.setState(i.tag, r);
  });
}
__name(applyChainingSubstitutionFormat3, "chainingSubstitutionFormat3$1");
function applyLigatureSubstitutionFormat1(i, e, t) {
  var r = e[t];
  r.setState(i.tag, i.substitution.ligGlyph);
  for (var length = i.substitution.components.length, s = 0; s < length; s++) {
    r = e[t + s + 1];
    r.setState("deleted", true);
  }
}
__name(applyLigatureSubstitutionFormat1, "ligatureSubstitutionFormat1$1");
