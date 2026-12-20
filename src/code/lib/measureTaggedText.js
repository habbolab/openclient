function measureTaggedText(
  text,
  style,
  wordWrap,
  context,
  measureText,
  measureTextAdvance,
  getFontProperties,
  canBreakChars,
  wordWrapSplit,
) {
  let taggedRuns = parseTaggedText(text, style);
  if (collapseNewlines(style.whiteSpace))
    for (let i = 0; i < taggedRuns.length; i++) {
      let run = taggedRuns[i];
      taggedRuns[i] = { text: run.text.replace(lineBreakRegex, " "), style: run.style };
    }
  let runLines = [];
  let currentLine = [];
  for (let taggedRun of taggedRuns) {
    let segments = taggedRun.text.split(newlineSplitRegex);
    for (let i = 0; i < segments.length; i++) {
      let segment = segments[i];
      if (
        segment ===
          `\r
` ||
        segment === "\r" ||
        segment ===
          `
`
      ) {
        runLines.push(currentLine);
        currentLine = [];
      } else {
        if (segment.length > 0) {
          currentLine.push({ text: segment, style: taggedRun.style });
        }
      }
    }
  }
  if (currentLine.length > 0 || runLines.length === 0) {
    runLines.push(currentLine);
  }
  let wrappedLines = wordWrap
    ? wordWrapTaggedLines(runLines, style, context, measureTextAdvance, canBreakChars, wordWrapSplit)
    : runLines;
  let lineWidths = [];
  let lineAscents = [];
  let lineDescents = [];
  let lineHeights = [];
  let lineTexts = [];
  let maxLineWidth = 0;
  let fontString = style._fontString;
  let fontProperties = getFontProperties(fontString);
  if (fontProperties.fontSize === 0) {
    fontProperties.fontSize = style.fontSize;
    fontProperties.ascent = style.fontSize;
  }
  let currentFont = "";
  let hasDropShadow = !!style.dropShadow;
  let strokeWidth = style._stroke?.width || 0;
  for (let line of wrappedLines) {
    let lineWidth = 0;
    let lineAscent = fontProperties.ascent;
    let lineDescent = fontProperties.descent;
    let lineText = "";
    for (let run of line) {
      let fontString = run.style._fontString;
      let runFontProperties = getFontProperties(fontString);
      if (fontString !== currentFont) {
        context.font = fontString;
        currentFont = fontString;
      }
      let runWidth = measureText(run.text, run.style.letterSpacing, context);
      lineWidth += runWidth;
      lineAscent = Math.max(lineAscent, runFontProperties.ascent);
      lineDescent = Math.max(lineDescent, runFontProperties.descent);
      lineText += run.text;
      let width = run.style._stroke?.width || 0;
      if (width > strokeWidth) {
        strokeWidth = width;
      }
      if (!hasDropShadow && run.style.dropShadow) {
        hasDropShadow = true;
      }
    }
    if (line.length === 0) {
      lineAscent = fontProperties.ascent;
      lineDescent = fontProperties.descent;
    }
    lineWidths.push(lineWidth);
    lineAscents.push(lineAscent);
    lineDescents.push(lineDescent);
    lineTexts.push(lineText);
    let lineHeight = style.lineHeight || lineAscent + lineDescent;
    lineHeights.push(lineHeight + style.leading);
    maxLineWidth = Math.max(maxLineWidth, lineWidth);
  }
  let strokePadding = strokeWidth;
  let contentWidth = maxLineWidth + strokePadding + (style.dropShadow ? style.dropShadow.distance : 0);
  let linesHeight = 0;
  for (let i = 0; i < lineHeights.length; i++) linesHeight += lineHeights[i];
  linesHeight = Math.max(linesHeight, lineHeights[0] + strokePadding);
  let contentHeight = linesHeight + (style.dropShadow ? style.dropShadow.distance : 0);
  let lineHeight = style.lineHeight || fontProperties.fontSize;
  return {
    width: contentWidth,
    height: contentHeight,
    lines: lineTexts,
    lineWidths,
    lineHeight: lineHeight + style.leading,
    maxLineWidth,
    fontProperties,
    runsByLine: wrappedLines,
    lineAscents,
    lineDescents,
    lineHeights,
    hasDropShadow,
  };
}
function wordWrapTaggedLines(lines, style, context, measureWidth, canBreakChars, wordWrapSplit) {
  let { letterSpacing, whiteSpace, wordWrapWidth, breakWords } = style;
  let collapse = collapseSpaces(whiteSpace);
  let maxWidth = wordWrapWidth + letterSpacing;
  let widthCache = {};
  let currentFont = "";
  let measureTokenWidth = __name((text, tokenStyle) => {
    let cacheKey = `${text}|${tokenStyle.styleKey}`;
    let width = widthCache[cacheKey];
    if (width === void 0) {
      let fontString = tokenStyle._fontString;
      if (fontString !== currentFont) {
        context.font = fontString;
        currentFont = fontString;
      }
      width = measureWidth(text, tokenStyle.letterSpacing, context) + tokenStyle.letterSpacing;
      widthCache[cacheKey] = width;
    }
    return width;
  }, "measureTokenWidth");
  let wrappedLines = [];
  for (let line of lines) {
    let tokens = tokenizeTaggedRuns(line);
    let length = wrappedLines.length;
    let getWordGroupWidth = __name((startIndex) => {
      let totalWidth = 0;
      let index = startIndex;
      do {
        let { token: tokenText, style: tokenStyle } = tokens[index];
        totalWidth += measureTokenWidth(tokenText, tokenStyle);
        index++;
      } while (index < tokens.length && tokens[index].continuesFromPrevious);
      return totalWidth;
    }, "getWordGroupWidth");
    let getWordGroupTokens = __name((startIndex) => {
      let groupTokens = [];
      let index = startIndex;
      do {
        groupTokens.push({ token: tokens[index].token, style: tokens[index].style });
        index++;
      } while (index < tokens.length && tokens[index].continuesFromPrevious);
      return groupTokens;
    }, "getWordGroupTokens");
    let currentRuns = [];
    let lineWidth = 0;
    let allowLeadingSpace = !collapse;
    let buildingRun = null;
    let flushBuildingRun = __name(() => {
      if (buildingRun && buildingRun.text.length > 0) {
        currentRuns.push(buildingRun);
      }
      buildingRun = null;
    }, "flushBuildingRun");
    let startNewLine = __name(() => {
      flushBuildingRun();
      if (currentRuns.length > 0) {
        let lastRun = currentRuns[currentRuns.length - 1];
        lastRun.text = trimRight(lastRun.text);
        if (lastRun.text.length === 0) {
          currentRuns.pop();
        }
      }
      wrappedLines.push(currentRuns);
      currentRuns = [];
      lineWidth = 0;
      allowLeadingSpace = false;
    }, "startNewLine");
    for (let tokenIndex = 0; tokenIndex < tokens.length; tokenIndex++) {
      let { token: tokenText, style: tokenStyle, continuesFromPrevious } = tokens[tokenIndex];
      let tokenWidth = measureTokenWidth(tokenText, tokenStyle);
      if (collapse) {
        let isSpace = isBreakingSpace(tokenText);
        let lastChar =
          buildingRun?.text[buildingRun.text.length - 1] ?? currentRuns[currentRuns.length - 1]?.text.slice(-1) ?? "";
        let lastIsSpace = lastChar ? isBreakingSpace(lastChar) : false;
        if (isSpace && lastIsSpace) continue;
      }
      let startsWord = !continuesFromPrevious;
      let wordGroupWidth = startsWord ? getWordGroupWidth(tokenIndex) : tokenWidth;
      if (wordGroupWidth > maxWidth && startsWord) {
        if ((lineWidth > 0 && startNewLine(), breakWords)) {
          let wordGroupTokens = getWordGroupTokens(tokenIndex);
          for (let j = 0; j < wordGroupTokens.length; j++) {
            let token = wordGroupTokens[j].token;
            let style = wordGroupTokens[j].style;
            let characterGroups = getCharacterGroups(token, breakWords, wordWrapSplit, canBreakChars);
            for (let characterGroup of characterGroups) {
              let groupWidth = measureTokenWidth(characterGroup, style);
              if (groupWidth + lineWidth > maxWidth) {
                startNewLine();
              }
              if (!buildingRun || buildingRun.style !== style) {
                flushBuildingRun();
                buildingRun = { text: characterGroup, style };
              } else {
                buildingRun.text += characterGroup;
              }
              lineWidth += groupWidth;
            }
          }
          tokenIndex += wordGroupTokens.length - 1;
        } else {
          let wordGroupTokens = getWordGroupTokens(tokenIndex);
          flushBuildingRun();
          wrappedLines.push(wordGroupTokens.map((groupToken) => ({ text: groupToken.token, style: groupToken.style })));
          allowLeadingSpace = false;
          tokenIndex += wordGroupTokens.length - 1;
        }
      } else if (wordGroupWidth + lineWidth > maxWidth && startsWord) {
        if (isBreakingSpace(tokenText)) {
          allowLeadingSpace = false;
          continue;
        }
        startNewLine();
        buildingRun = { text: tokenText, style: tokenStyle };
        lineWidth = tokenWidth;
      } else if (continuesFromPrevious && !breakWords) {
        if (!buildingRun || buildingRun.style !== tokenStyle) {
          flushBuildingRun();
          buildingRun = { text: tokenText, style: tokenStyle };
        } else {
          buildingRun.text += tokenText;
        }
        lineWidth += tokenWidth;
      } else {
        let isSpace = isBreakingSpace(tokenText);
        if (lineWidth === 0 && isSpace && !allowLeadingSpace) continue;
        if (!buildingRun || buildingRun.style !== tokenStyle) {
          flushBuildingRun();
          buildingRun = { text: tokenText, style: tokenStyle };
        } else {
          buildingRun.text += tokenText;
        }
        lineWidth += tokenWidth;
      }
    }
    flushBuildingRun();
    if (currentRuns.length > 0) {
      let lastRun = currentRuns[currentRuns.length - 1];
      lastRun.text = trimRight(lastRun.text);
      if (lastRun.text.length === 0) {
        currentRuns.pop();
      }
    }
    if (currentRuns.length > 0 || wrappedLines.length === length) {
      wrappedLines.push(currentRuns);
    }
  }
  return wrappedLines;
}
function tokenizeTaggedRuns(runs) {
  let tokens = [];
  let previousWasWord = false;
  for (let run of runs) {
    let parts = tokenize(run.text);
    let isFirstToken = true;
    for (let token of parts) {
      let isSpaceOrNewline = isBreakingSpace(token) || isNewline(token);
      let continuesFromPrevious = isFirstToken && previousWasWord && !isSpaceOrNewline;
      tokens.push({ token, style: run.style, continuesFromPrevious });
      previousWasWord = !isSpaceOrNewline;
      isFirstToken = false;
    }
  }
  return tokens;
}
var lineBreakRegex;
var initMeasureTaggedText = __esm(() => {
  "use strict";

  initParseTaggedText();
  initIsNewline();
  lineBreakRegex = /\r\n|\r|\n/g;
  __name(measureTaggedText, "measureTaggedText");
  __name(wordWrapTaggedLines, "wordWrapTaggedLines");
  __name(tokenizeTaggedRuns, "tokenizeTaggedRuns");
});
