function isNewline(char) {
  return typeof char != "string" ? false : newlines.has(char.charCodeAt(0));
}
function isBreakingSpace(char, nextChar) {
  return typeof char != "string" ? false : breakingSpaces.has(char.charCodeAt(0));
}
function isBreakAfterChar(char) {
  return typeof char != "string" ? false : breakAfterChars.has(char.charCodeAt(0));
}
function collapseSpaces(whiteSpace) {
  return whiteSpace === "normal" || whiteSpace === "pre-line";
}
function collapseNewlines(whiteSpace) {
  return whiteSpace === "normal";
}
function trimRight(text) {
  if (typeof text != "string") return "";
  let end = text.length - 1;
  for (; end >= 0 && isBreakingSpace(text[end]);) end--;
  return end < text.length - 1 ? text.slice(0, end + 1) : text;
}
function tokenize(text) {
  let tokens = [];
  let word = [];
  if (typeof text != "string") return tokens;
  for (let index = 0; index < text.length; index++) {
    let char = text[index];
    let nextChar = text[index + 1];
    if (isBreakingSpace(char, nextChar) || isNewline(char)) {
      if (word.length > 0) {
        tokens.push(word.join(""));
        word.length = 0;
      }
      if (
        char === "\r" &&
        nextChar ===
          `
`
      ) {
        tokens.push(`\r
`);
        index++;
      } else {
        tokens.push(char);
      }
      continue;
    }
    word.push(char);
    if (isBreakAfterChar(char) && nextChar && !isBreakingSpace(nextChar) && !isNewline(nextChar)) {
      tokens.push(word.join(""));
      word.length = 0;
    }
  }
  if (word.length > 0) {
    tokens.push(word.join(""));
  }
  return tokens;
}
function getCharacterGroups(text, breakWords, splitText, shouldBreak) {
  let characters = splitText(text);
  let groups = [];
  for (let index = 0; index < characters.length; index++) {
    let group = characters[index];
    let previous = group;
    let offset = 1;
    for (; characters[index + offset];) {
      let next = characters[index + offset];
      if (!shouldBreak(previous, next, text, index, breakWords)) {
        group += next;
        previous = next;
        offset++;
      } else break;
    }
    index += offset - 1;
    groups.push(group);
  }
  return groups;
}
var newlineCodes;
var newlines;
var breakingSpaceCodes;
var breakingSpaces;
var collapsibleSpaceCodes;
var collapsibleSpaces;
var breakAfterCharCodes;
var breakAfterChars;
var newlineSplitRegex;
var newlineRegex;
var initIsNewline = __esm(() => {
  "use strict";

  newlineCodes = [10, 13];
  newlines = new Set(newlineCodes);
  breakingSpaceCodes = [9, 32, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8200, 8201, 8202, 8287, 12288];
  breakingSpaces = new Set(breakingSpaceCodes);
  collapsibleSpaceCodes = [9, 32];
  collapsibleSpaces = new Set(collapsibleSpaceCodes);
  breakAfterCharCodes = [45, 8208, 8211, 8212, 173];
  breakAfterChars = new Set(breakAfterCharCodes);
  newlineSplitRegex = /(\r\n|\r|\n)/;
  newlineRegex = /(?:\r\n|\r|\n)/;
  __name(isNewline, "isNewline");
  __name(isBreakingSpace, "isBreakingSpace");
  __name(isBreakAfterChar, "isBreakAfterChar");
  __name(collapseSpaces, "collapseSpaces");
  __name(collapseNewlines, "collapseNewlines");
  __name(trimRight, "trimRight");
  __name(tokenize, "tokenize");
  __name(getCharacterGroups, "getCharacterGroups");
});
