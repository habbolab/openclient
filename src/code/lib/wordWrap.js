function getFromCache(text, letterSpacing, cache, context, measureText) {
  let width = cache[text];
  if (typeof width != "number") {
    width = measureText(text, letterSpacing, context) + letterSpacing;
    cache[text] = width;
  }
  return width;
}
function wordWrap(text, style, canvas, measureText, canBreakWords, shouldBreak, splitText) {
  let context = canvas.getContext("2d", measureContextSettings);
  context.font = style._fontString;
  let lineWidth = 0;
  let line = "";
  let lines = [];
  let widthCache = Object.create(null);
  let { letterSpacing, whiteSpace } = style;
  let shouldCollapseSpaces = collapseSpaces(whiteSpace);
  let shouldCollapseNewlines = collapseNewlines(whiteSpace);
  let canPrependSpaces = !shouldCollapseSpaces;
  let maxLineWidth = style.wordWrapWidth + letterSpacing;
  let tokens = tokenize(text);
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i];
    if (isNewline(token)) {
      if (!shouldCollapseNewlines) {
        lines.push(trimRight(line));
        canPrependSpaces = !shouldCollapseSpaces;
        line = "";
        lineWidth = 0;
        continue;
      }
      token = " ";
    }
    if (shouldCollapseSpaces) {
      let isCurrentSpace = isBreakingSpace(token);
      let previousIsSpace = isBreakingSpace(line[line.length - 1]);
      if (isCurrentSpace && previousIsSpace) continue;
    }
    let fromCache = getFromCache(token, letterSpacing, widthCache, context, measureText);
    if (fromCache > maxLineWidth) {
      if (
        (line !== "" && (lines.push(trimRight(line)), (line = ""), (lineWidth = 0)),
        canBreakWords(token, style.breakWords))
      ) {
        let characterGroups = getCharacterGroups(token, style.breakWords, splitText, shouldBreak);
        for (let characterGroup of characterGroups) {
          let fromCache = getFromCache(characterGroup, letterSpacing, widthCache, context, measureText);
          if (fromCache + lineWidth > maxLineWidth) {
            lines.push(trimRight(line));
            canPrependSpaces = false;
            line = "";
            lineWidth = 0;
          }
          line += characterGroup;
          lineWidth += fromCache;
        }
      } else {
        if (line.length > 0) {
          lines.push(trimRight(line));
          line = "";
          lineWidth = 0;
        }
        lines.push(trimRight(token));
        canPrependSpaces = false;
        line = "";
        lineWidth = 0;
      }
    } else {
      if (fromCache + lineWidth > maxLineWidth) {
        canPrependSpaces = false;
        lines.push(trimRight(line));
        line = "";
        lineWidth = 0;
      }
      if (line.length > 0 || !isBreakingSpace(token) || canPrependSpaces) {
        line += token;
        lineWidth += fromCache;
      }
    }
  }
  let lastLine = trimRight(line);
  if (lastLine.length > 0) {
    lines.push(lastLine);
  }
  return lines.join(`
`);
}
var measureContextSettings;
var initWordWrap = __esm(() => {
  "use strict";

  initIsNewline();
  measureContextSettings = { willReadFrequently: true };
  __name(getFromCache, "getFromCache");
  __name(wordWrap, "wordWrap");
});
