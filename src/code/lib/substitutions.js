var substitutions = {
  11: applySingleSubstitutionFormat1,
  12: applySingleSubstitutionFormat2,
  63: applyChainingSubstitutionFormat3,
  41: applyLigatureSubstitutionFormat1,
};
function applySubstitution(action, tokens, index) {
  if (action instanceof SubstitutionAction && substitutions[action.id]) {
    substitutions[action.id](action, tokens, index);
  }
}
__name(applySubstitution, "applySubstitution");
function willConnectPrev(context) {
  for (var backtrack = [].concat(context.backtrack), i = backtrack.length - 1; i >= 0; i--) {
    var char = backtrack[i];
    var isIsolated = isIsolatedArabicChar(char);
    var isTashkeel = isTashkeelArabicChar(char);
    if (!isIsolated && !isTashkeel) return true;
    if (isIsolated) return false;
  }
  return false;
}
__name(willConnectPrev, "willConnectPrev");
function willConnectNext(context) {
  if (isIsolatedArabicChar(context.current)) return false;
  for (var i = 0; i < context.lookahead.length; i++) {
    var char = context.lookahead[i];
    var isTashkeel = isTashkeelArabicChar(char);
    if (!isTashkeel) return true;
  }
  return false;
}
__name(willConnectNext, "willConnectNext");
function arabicPresentationForms(range) {
  var self = this;
  var scriptTag = "arab";
  var features = this.featuresTags[scriptTag];
  var rangeTokens = this.tokenizer.getRangeTokens(range);
  if (rangeTokens.length !== 1) {
    var contextParams = new ContextParams(
      rangeTokens.map(function (token) {
        return token.getState("glyphIndex");
      }),
      0,
    );
    var charContextParams = new ContextParams(
      rangeTokens.map(function (token) {
        return token.char;
      }),
      0,
    );
    rangeTokens.forEach(function (token, index) {
      if (!isTashkeelArabicChar(token.char)) {
        contextParams.setCurrentIndex(index);
        charContextParams.setCurrentIndex(index);
        var joinFlags = 0;
        if (willConnectPrev(charContextParams)) {
          joinFlags |= 1;
        }
        if (willConnectNext(charContextParams)) {
          joinFlags |= 2;
        }
        var feature;
        switch (joinFlags) {
          case 1:
            feature = "fina";
            break;
          case 2:
            feature = "init";
            break;
          case 3:
            feature = "medi";
            break;
        }
        if (features.indexOf(feature) !== -1) {
          var lookups = self.query.lookupFeature({ tag: feature, script: scriptTag, contextParams });
          if (lookups instanceof Error) return console.info(lookups.message);
          lookups.forEach(function (lookup, index) {
            if (lookup instanceof SubstitutionAction) {
              applySubstitution(lookup, rangeTokens, index);
              contextParams.context[index] = lookup.substitution;
            }
          });
        }
      }
    });
  }
}
__name(arabicPresentationForms, "arabicPresentationForms");
function getContextParams(tokens, index) {
  var values = tokens.map(function (token) {
    return token.activeState.value;
  });
  return new ContextParams(values, index || 0);
}
__name(getContextParams, "getContextParams");
function arabicRequiredLigatures(range) {
  var self = this;
  var scriptTag = "arab";
  var rangeTokens = this.tokenizer.getRangeTokens(range);
  var contextParams = getContextParams(rangeTokens);
  contextParams.context.forEach(function (value, index) {
    contextParams.setCurrentIndex(index);
    var lookups = self.query.lookupFeature({ tag: "rlig", script: scriptTag, contextParams });
    if (lookups.length) {
      lookups.forEach(function (lookup) {
        return applySubstitution(lookup, rangeTokens, index);
      });
      contextParams = getContextParams(rangeTokens);
    }
  });
}
__name(arabicRequiredLigatures, "arabicRequiredLigatures");
function latinWordStartCheck(context) {
  var current = context.current;
  var previous = context.get(-1);
  return (previous === null && isLatinChar(current)) || (!isLatinChar(previous) && isLatinChar(current));
}
__name(latinWordStartCheck, "latinWordStartCheck");
function latinWordEndCheck(context) {
  var next = context.get(1);
  return next === null || !isLatinChar(next);
}
__name(latinWordEndCheck, "latinWordEndCheck");
