function measureTaggedText(i, style, wordWrap, context, a, s, getFontProperties, d, c) {
  let taggedRuns = parseTaggedText(i, style);
  if (collapseNewlines(style.whiteSpace))
    for (let i = 0; i < taggedRuns.length; i++) {
      let Ue = taggedRuns[i];
      taggedRuns[i] = { text: Ue.text.replace(lineBreakRegex, " "), style: Ue.style };
    }
  let runLines = [];
  let currentLine = [];
  for (let ce of taggedRuns) {
    let Ue = ce.text.split(newlineSplitRegex);
    for (let i = 0; i < Ue.length; i++) {
      let Ye = Ue[i];
      if (
        Ye ===
          `\r
` ||
        Ye === "\r" ||
        Ye ===
          `
`
      ) {
        runLines.push(currentLine);
        currentLine = [];
      } else {
        if (Ye.length > 0) {
          currentLine.push({ text: Ye, style: ce.style });
        }
      }
    }
  }
  if (currentLine.length > 0 || runLines.length === 0) {
    runLines.push(currentLine);
  }
  let wrappedLines = wordWrap ? wordWrapTaggedLines(runLines, style, context, s, d, c) : runLines;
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
  for (let ce of wrappedLines) {
    let Ue = 0;
    let lineAscent = fontProperties.ascent;
    let Ye = fontProperties.descent;
    let lineText = "";
    for (let run of ce) {
      let fontString = run.style._fontString;
      let runFontProperties = getFontProperties(fontString);
      if (fontString !== currentFont) {
        context.font = fontString;
        currentFont = fontString;
      }
      let runWidth = a(run.text, run.style.letterSpacing, context);
      Ue += runWidth;
      lineAscent = Math.max(lineAscent, runFontProperties.ascent);
      Ye = Math.max(Ye, runFontProperties.descent);
      lineText += run.text;
      let width = run.style._stroke?.width || 0;
      if (width > strokeWidth) {
        strokeWidth = width;
      }
      if (!hasDropShadow && run.style.dropShadow) {
        hasDropShadow = true;
      }
    }
    if (ce.length === 0) {
      lineAscent = fontProperties.ascent;
      Ye = fontProperties.descent;
    }
    lineWidths.push(Ue);
    lineAscents.push(lineAscent);
    lineDescents.push(Ye);
    lineTexts.push(lineText);
    let lineHeight = style.lineHeight || lineAscent + Ye;
    lineHeights.push(lineHeight + style.leading);
    maxLineWidth = Math.max(maxLineWidth, Ue);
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
function wordWrapTaggedLines(lines, style, context, measureWidth, a, s) {
  let { letterSpacing, whiteSpace, wordWrapWidth, breakWords } = style;
  let collapse = collapseSpaces(whiteSpace);
  let maxWidth = wordWrapWidth + letterSpacing;
  let widthCache = {};
  let currentFont = "";
  let measureTokenWidth = __name((v, w) => {
    let I = `${v}|${w.styleKey}`;
    let C = widthCache[I];
    if (C === void 0) {
      let fontString = w._fontString;
      if (fontString !== currentFont) {
        context.font = fontString;
        currentFont = fontString;
      }
      C = measureWidth(v, w.letterSpacing, context) + w.letterSpacing;
      widthCache[I] = C;
    }
    return C;
  }, "measureTokenWidth");
  let wrappedLines = [];
  for (let line of lines) {
    let tokens = tokenizeTaggedRuns(line);
    let length = wrappedLines.length;
    let getWordGroupWidth = __name((Y) => {
      let te = 0;
      let J = Y;
      do {
        let { token: ce, style: Ue } = tokens[J];
        te += measureTokenWidth(ce, Ue);
        J++;
      } while (J < tokens.length && tokens[J].continuesFromPrevious);
      return te;
    }, "getWordGroupWidth");
    let getWordGroupTokens = __name((Y) => {
      let te = [];
      let J = Y;
      do {
        te.push({ token: tokens[J].token, style: tokens[J].style });
        J++;
      } while (J < tokens.length && tokens[J].continuesFromPrevious);
      return te;
    }, "getWordGroupTokens");
    let currentRuns = [];
    let lineWidth = 0;
    let S = !collapse;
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
        let Y = currentRuns[currentRuns.length - 1];
        Y.text = trimRight(Y.text);
        if (Y.text.length === 0) {
          currentRuns.pop();
        }
      }
      wrappedLines.push(currentRuns);
      currentRuns = [];
      lineWidth = 0;
      S = false;
    }, "startNewLine");
    for (let Y = 0; Y < tokens.length; Y++) {
      let { token: te, style: J, continuesFromPrevious: ce } = tokens[Y];
      let Ue = measureTokenWidth(te, J);
      if (collapse) {
        let Ct = isBreakingSpace(te);
        let q =
          buildingRun?.text[buildingRun.text.length - 1] ?? currentRuns[currentRuns.length - 1]?.text.slice(-1) ?? "";
        let pe = q ? isBreakingSpace(q) : false;
        if (Ct && pe) continue;
      }
      let me = !ce;
      let Ye = me ? getWordGroupWidth(Y) : Ue;
      if (Ye > maxWidth && me) {
        if ((lineWidth > 0 && startNewLine(), breakWords)) {
          let wordGroupTokens = getWordGroupTokens(Y);
          for (let j = 0; j < wordGroupTokens.length; j++) {
            let token = wordGroupTokens[j].token;
            let style = wordGroupTokens[j].style;
            let characterGroups = getCharacterGroups(token, breakWords, s, a);
            for (let Ae of characterGroups) {
              let wr = measureTokenWidth(Ae, style);
              if (wr + lineWidth > maxWidth) {
                startNewLine();
              }
              if (!buildingRun || buildingRun.style !== style) {
                flushBuildingRun();
                buildingRun = { text: Ae, style };
              } else {
                buildingRun.text += Ae;
              }
              lineWidth += wr;
            }
          }
          Y += wordGroupTokens.length - 1;
        } else {
          let wordGroupTokens = getWordGroupTokens(Y);
          flushBuildingRun();
          wrappedLines.push(wordGroupTokens.map((q) => ({ text: q.token, style: q.style })));
          S = false;
          Y += wordGroupTokens.length - 1;
        }
      } else if (Ye + lineWidth > maxWidth && me) {
        if (isBreakingSpace(te)) {
          S = false;
          continue;
        }
        startNewLine();
        buildingRun = { text: te, style: J };
        lineWidth = Ue;
      } else if (ce && !breakWords) {
        if (!buildingRun || buildingRun.style !== J) {
          flushBuildingRun();
          buildingRun = { text: te, style: J };
        } else {
          buildingRun.text += te;
        }
        lineWidth += Ue;
      } else {
        let Ct = isBreakingSpace(te);
        if (lineWidth === 0 && Ct && !S) continue;
        if (!buildingRun || buildingRun.style !== J) {
          flushBuildingRun();
          buildingRun = { text: te, style: J };
        } else {
          buildingRun.text += te;
        }
        lineWidth += Ue;
      }
    }
    flushBuildingRun();
    if (currentRuns.length > 0) {
      let Y = currentRuns[currentRuns.length - 1];
      Y.text = trimRight(Y.text);
      if (Y.text.length === 0) {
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
