var TradingNameScamDetector = class TradingNameScamDetector {
  static {
    __name(this, "TradingNameScamDetector");
  }
  static MAX_CASE_CHANGES = 2;
  static MAX_SMALL_PUNCTUATION_DEVIATIONS = 2;
  static ALLOWED_PUNCTUATION = "_-=?!@:.,;";
  static SMALL_PUNCTUATION = ".,:";
  static EXTRA_ALLOWED_LETTERS = "\xC5\xC4\xD6\xE5\xE4\xF6\u015E\xC7\xDC\u011E\u015F\xE7\u0131\xFC\u011F";
  static CONFUSABLE_GROUPS = [
    "0Oo\xD6\xF6",
    "1lI!",
    ".,",
    ";:",
    "A\xC5\xC4a\xE5\xE4",
    "C\xC7c\xE7",
    "G\u011Eg\u011F",
    "S\u015Es\u015F",
    "U\xDCu\xFC",
  ];
  static _confusableGroupByCharacter = null;
  static detect(tradedUserName, roomUserNames, friendNames) {
    return new TradingNameScamDetectionResult(
      TradingNameScamDetector.collectMatchingNames(tradedUserName, roomUserNames),
      TradingNameScamDetector.collectMatchingNames(tradedUserName, friendNames),
    );
  }
  static isPotentialScamName(tradedUserName, candidateName) {
    return tradedUserName == null ||
      candidateName == null ||
      tradedUserName.length === 0 ||
      candidateName.length === 0 ||
      tradedUserName === candidateName ||
      !TradingNameScamDetector.isAllowedName(tradedUserName) ||
      !TradingNameScamDetector.isAllowedName(candidateName)
      ? false
      : TradingNameScamDetector.compareNames(tradedUserName, candidateName, 0, 0, 0, 0, new Map());
  }
  static collectMatchingNames(tradedUserName, candidateNames) {
    let matches = [];
    if (candidateNames == null || tradedUserName == null || tradedUserName.length === 0) return matches;
    let seenKeys = new Set();
    for (let candidate of candidateNames) {
      let candidateName = typeof candidate == "string" ? candidate : null;
      if (candidateName == null || candidateName.length === 0 || candidateName === tradedUserName) continue;
      let seenKey = `name:${candidateName}`;
      if (!seenKeys.has(seenKey)) {
        if (TradingNameScamDetector.isPotentialScamName(tradedUserName, candidateName)) {
          seenKeys.add(seenKey);
          matches.push(candidateName);
        }
      }
    }
    return matches;
  }
  static compareNames(firstName, secondName, firstIndex, secondIndex, punctuationDeviations, caseChanges, cache) {
    if (
      punctuationDeviations > TradingNameScamDetector.MAX_SMALL_PUNCTUATION_DEVIATIONS ||
      caseChanges > TradingNameScamDetector.MAX_CASE_CHANGES
    )
      return false;
    let cacheKey = `${firstIndex}|${secondIndex}|${punctuationDeviations}|${caseChanges}`;
    let cachedResult = cache.get(cacheKey);
    if (cachedResult !== void 0) return cachedResult;
    let isMatch = false;
    if (firstIndex === firstName.length && secondIndex === secondName.length) isMatch = true;
    else if (firstIndex < firstName.length && secondIndex < secondName.length) {
      let firstChar = firstName.charAt(firstIndex);
      let secondChar = secondName.charAt(secondIndex);
      if (firstChar === secondChar) {
        isMatch = TradingNameScamDetector.compareNames(
          firstName,
          secondName,
          firstIndex + 1,
          secondIndex + 1,
          punctuationDeviations,
          caseChanges,
          cache,
        );
      } else {
        if (TradingNameScamDetector.isCaseOnlyChange(firstChar, secondChar)) {
          isMatch = TradingNameScamDetector.compareNames(
            firstName,
            secondName,
            firstIndex + 1,
            secondIndex + 1,
            punctuationDeviations,
            caseChanges + 1,
            cache,
          );
        } else {
          if (TradingNameScamDetector.areConfusable(firstChar, secondChar)) {
            isMatch = TradingNameScamDetector.compareNames(
              firstName,
              secondName,
              firstIndex + 1,
              secondIndex + 1,
              punctuationDeviations,
              caseChanges,
              cache,
            );
          }
        }
      }
    }
    if (
      !isMatch &&
      firstIndex < firstName.length &&
      TradingNameScamDetector.isSmallPunctuation(firstName.charAt(firstIndex))
    ) {
      isMatch = TradingNameScamDetector.compareNames(
        firstName,
        secondName,
        firstIndex + 1,
        secondIndex,
        punctuationDeviations + 1,
        caseChanges,
        cache,
      );
    }
    if (
      !isMatch &&
      secondIndex < secondName.length &&
      TradingNameScamDetector.isSmallPunctuation(secondName.charAt(secondIndex))
    ) {
      isMatch = TradingNameScamDetector.compareNames(
        firstName,
        secondName,
        firstIndex,
        secondIndex + 1,
        punctuationDeviations + 1,
        caseChanges,
        cache,
      );
    }
    cache.set(cacheKey, isMatch);
    return isMatch;
  }
  static isAllowedName(name) {
    for (let i = 0; i < name.length; i++) if (!TradingNameScamDetector.isAllowedCharacter(name.charAt(i))) return false;
    return true;
  }
  static isAllowedCharacter(character) {
    if (character == null || character.length !== 1) return false;
    let charCode = character.charCodeAt(0);
    return (charCode >= 48 && charCode <= 57) ||
      (charCode >= 65 && charCode <= 90) ||
      (charCode >= 97 && charCode <= 122)
      ? true
      : TradingNameScamDetector.ALLOWED_PUNCTUATION.includes(character) ||
          TradingNameScamDetector.EXTRA_ALLOWED_LETTERS.includes(character);
  }
  static isLetter(character) {
    if (character == null || character.length !== 1) return false;
    let charCode = character.charCodeAt(0);
    return (
      (charCode >= 65 && charCode <= 90) ||
      (charCode >= 97 && charCode <= 122) ||
      TradingNameScamDetector.EXTRA_ALLOWED_LETTERS.includes(character)
    );
  }
  static isCaseOnlyChange(firstChar, secondChar) {
    return !TradingNameScamDetector.isLetter(firstChar) ||
      !TradingNameScamDetector.isLetter(secondChar) ||
      firstChar === secondChar
      ? false
      : firstChar.toLowerCase() === secondChar.toLowerCase() && firstChar.toUpperCase() === secondChar.toUpperCase();
  }
  static isSmallPunctuation(character) {
    return TradingNameScamDetector.SMALL_PUNCTUATION.includes(character);
  }
  static areConfusable(firstChar, secondChar) {
    if (firstChar == null || secondChar == null || firstChar === secondChar) return false;
    let confusableGroupByCharacter = TradingNameScamDetector.getConfusableGroupByCharacter();
    let firstGroup = confusableGroupByCharacter.get(firstChar);
    let secondGroup = confusableGroupByCharacter.get(secondChar);
    return firstGroup != null && firstGroup === secondGroup;
  }
  static getConfusableGroupByCharacter() {
    if (TradingNameScamDetector._confusableGroupByCharacter == null) {
      TradingNameScamDetector._confusableGroupByCharacter = new Map();
      for (let group of TradingNameScamDetector.CONFUSABLE_GROUPS)
        for (let i = 0; i < group.length; i++)
          TradingNameScamDetector._confusableGroupByCharacter.set(group.charAt(i), group);
    }
    return TradingNameScamDetector._confusableGroupByCharacter;
  }
};
