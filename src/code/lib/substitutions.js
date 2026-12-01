var substitutions = {
  11: applySingleSubstitutionFormat1,
  12: applySingleSubstitutionFormat2,
  63: applyChainingSubstitutionFormat3,
  41: applyLigatureSubstitutionFormat1,
};
function applySubstitution(i, e, t) {
  if (i instanceof SubstitutionAction && substitutions[i.id]) {
    substitutions[i.id](i, e, t);
  }
}
__name(applySubstitution, "applySubstitution");
function willConnectPrev(i) {
  for (var e = [].concat(i.backtrack), t = e.length - 1; t >= 0; t--) {
    var r = e[t];
    var a = isIsolatedArabicChar(r);
    var s = isTashkeelArabicChar(r);
    if (!a && !s) return true;
    if (a) return false;
  }
  return false;
}
__name(willConnectPrev, "willConnectPrev");
function willConnectNext(i) {
  if (isIsolatedArabicChar(i.current)) return false;
  for (var e = 0; e < i.lookahead.length; e++) {
    var t = i.lookahead[e];
    var r = isTashkeelArabicChar(t);
    if (!r) return true;
  }
  return false;
}
__name(willConnectNext, "willConnectNext");
function arabicPresentationForms(i) {
  var e = this;
  var t = "arab";
  var r = this.featuresTags[t];
  var a = this.tokenizer.getRangeTokens(i);
  if (a.length !== 1) {
    var s = new ContextParams(
      a.map(function (d) {
        return d.getState("glyphIndex");
      }),
      0,
    );
    var o = new ContextParams(
      a.map(function (d) {
        return d.char;
      }),
      0,
    );
    a.forEach(function (d, c) {
      if (!isTashkeelArabicChar(d.char)) {
        s.setCurrentIndex(c);
        o.setCurrentIndex(c);
        var f = 0;
        if (willConnectPrev(o)) {
          f |= 1;
        }
        if (willConnectNext(o)) {
          f |= 2;
        }
        var l;
        switch (f) {
          case 1:
            l = "fina";
            break;
          case 2:
            l = "init";
            break;
          case 3:
            l = "medi";
            break;
        }
        if (r.indexOf(l) !== -1) {
          var b = e.query.lookupFeature({ tag: l, script: t, contextParams: s });
          if (b instanceof Error) return console.info(b.message);
          b.forEach(function (_, u) {
            if (_ instanceof SubstitutionAction) {
              applySubstitution(_, a, u);
              s.context[u] = _.substitution;
            }
          });
        }
      }
    });
  }
}
__name(arabicPresentationForms, "arabicPresentationForms");
function getContextParams(i, e) {
  var t = i.map(function (r) {
    return r.activeState.value;
  });
  return new ContextParams(t, e || 0);
}
__name(getContextParams, "getContextParams");
function arabicRequiredLigatures(i) {
  var e = this;
  var t = "arab";
  var r = this.tokenizer.getRangeTokens(i);
  var a = getContextParams(r);
  a.context.forEach(function (s, o) {
    a.setCurrentIndex(o);
    var d = e.query.lookupFeature({ tag: "rlig", script: t, contextParams: a });
    if (d.length) {
      d.forEach(function (c) {
        return applySubstitution(c, r, o);
      });
      a = getContextParams(r);
    }
  });
}
__name(arabicRequiredLigatures, "arabicRequiredLigatures");
function latinWordStartCheck(i) {
  var e = i.current;
  var t = i.get(-1);
  return (t === null && isLatinChar(e)) || (!isLatinChar(t) && isLatinChar(e));
}
__name(latinWordStartCheck, "latinWordStartCheck");
function latinWordEndCheck(i) {
  var e = i.get(1);
  return e === null || !isLatinChar(e);
}
__name(latinWordEndCheck, "latinWordEndCheck");
