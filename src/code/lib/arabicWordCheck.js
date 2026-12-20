var arabicWordCheck = { startCheck: arabicWordStartCheck, endCheck: arabicWordEndCheck };
function arabicSentenceStartCheck(context) {
  var current = context.current;
  var previous = context.get(-1);
  return (isArabicChar(current) || isTashkeelArabicChar(current)) && !isArabicChar(previous);
}
__name(arabicSentenceStartCheck, "arabicSentenceStartCheck");
function arabicSentenceEndCheck(context) {
  var next = context.get(1);
  switch (true) {
    case next === null:
      return true;
    case !isArabicChar(next) && !isTashkeelArabicChar(next):
      var isSpace = isWhiteSpace(next);
      if (!isSpace) return true;
      if (isSpace) {
        var hasArabicAhead = false;
        hasArabicAhead = context.lookahead.some(function (char) {
          return isArabicChar(char) || isTashkeelArabicChar(char);
        });
        if (!hasArabicAhead) return true;
      }
      break;
    default:
      return false;
  }
}
__name(arabicSentenceEndCheck, "arabicSentenceEndCheck");
