function hasTagStyles(style) {
  return !!style.tagStyles && Object.keys(style.tagStyles).length > 0;
}
function hasTagMarkup(text) {
  return text.includes("<");
}
function createMergedStyle(baseStyle, tagStyle) {
  return baseStyle.clone().assign(tagStyle);
}
function parseTaggedText(text, style) {
  let segments = [];
  let tagStyles = style.tagStyles;
  if (!hasTagStyles(style) || !hasTagMarkup(text)) {
    segments.push({ text, style });
    return segments;
  }
  let styleStack = [style];
  let tagStack = [];
  let buffer = "";
  let position = 0;
  for (; position < text.length;) {
    let char = text[position];
    if (char === "<") {
      let index = text.indexOf(">", position);
      if (index === -1) {
        buffer += char;
        position++;
        continue;
      }
      let index2 = text.indexOf("<", position + 1);
      if (index2 !== -1 && index2 < index) {
        buffer += char;
        position++;
        continue;
      }
      let tagContent = text.slice(position + 1, index);
      if (tagContent.startsWith("/")) {
        let _ = tagContent.slice(1).trim();
        if (tagStack.length > 0 && tagStack[tagStack.length - 1] === _) {
          if (buffer.length > 0) {
            segments.push({ text: buffer, style: styleStack[styleStack.length - 1] });
            buffer = "";
          }
          styleStack.pop();
          tagStack.pop();
          position = index + 1;
          continue;
        } else {
          buffer += text.slice(position, index + 1);
          position = index + 1;
          continue;
        }
      } else {
        let _ = tagContent.trim();
        if (tagStyles[_]) {
          if (buffer.length > 0) {
            segments.push({ text: buffer, style: styleStack[styleStack.length - 1] });
            buffer = "";
          }
          let parentStyle = styleStack[styleStack.length - 1];
          let mergedStyle = createMergedStyle(parentStyle, tagStyles[_]);
          styleStack.push(mergedStyle);
          tagStack.push(_);
          position = index + 1;
          continue;
        } else {
          buffer += text.slice(position, index + 1);
          position = index + 1;
          continue;
        }
      }
    } else {
      buffer += char;
      position++;
    }
  }
  if (buffer.length > 0) {
    segments.push({ text: buffer, style: styleStack[styleStack.length - 1] });
  }
  return segments;
}
var initParseTaggedText = __esm(() => {
  "use strict";

  __name(hasTagStyles, "hasTagStyles");
  __name(hasTagMarkup, "hasTagMarkup");
  __name(createMergedStyle, "createMergedStyle");
  __name(parseTaggedText, "parseTaggedText");
});
