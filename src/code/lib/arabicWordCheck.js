var arabicWordCheck = { startCheck: arabicWordStartCheck, endCheck: arabicWordEndCheck };
function arabicSentenceStartCheck(i) {
  var current = i.current;
  var t = i.get(-1);
  return (isArabicChar(current) || isTashkeelArabicChar(current)) && !isArabicChar(t);
}
__name(arabicSentenceStartCheck, "arabicSentenceStartCheck");
function arabicSentenceEndCheck(i) {
  var e = i.get(1);
  switch (true) {
    case e === null:
      return true;
    case !isArabicChar(e) && !isTashkeelArabicChar(e):
      var t = isWhiteSpace(e);
      if (!t) return true;
      if (t) {
        var r = false;
        r = i.lookahead.some(function (a) {
          return isArabicChar(a) || isTashkeelArabicChar(a);
        });
        if (!r) return true;
      }
      break;
    default:
      return false;
  }
}
__name(arabicSentenceEndCheck, "arabicSentenceEndCheck");
