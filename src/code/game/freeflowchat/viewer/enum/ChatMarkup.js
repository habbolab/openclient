var ChatMarkup = class ChatMarkup {
  static {
    __name(this, "ChatMarkup");
  }
  static TABLE_TAB_MARKER = "<chat-table-tab/>";
  static ESCAPED_TABLE_TAB_MARKER = "&lt;chat-table-tab/&gt;";
  static TABLE_TAB_TAG = "a";
  static TRAILING_WHITESPACE = /[ \t]+$/;
  static LEADING_WHITESPACE = /^[ \t]+/;
  static COLOUR_ARRAY = [
    ["red", 9115929],
    ["orange", 10238720],
    ["yellow", 7297792],
    ["green", 32768],
    ["cyan", 32639],
    ["blue", 19609],
    ["purple", 4980812],
    ["pink", 10228827],
  ];
  static COLOUR_ARRAY_FOR_WHITE = [
    ["red", 16745861],
    ["orange", 16751445],
    ["yellow", 16769126],
    ["green", 6738794],
    ["cyan", 5233370],
    ["blue", 7057151],
    ["purple", 12688127],
    ["pink", 16745919],
  ];
  static _ra9d7927d45928c = ChatMarkup.COLOUR_ARRAY.map(([tag]) => tag);
  static getColourArray(color) {
    return color === 16777215 ? ChatMarkup.COLOUR_ARRAY_FOR_WHITE : ChatMarkup.COLOUR_ARRAY;
  }
  static toHexColor(color) {
    return `#${color.toString(16).padStart(6, "0").toUpperCase()}`;
  }
  static getHexColorForTag(tag, color) {
    for (let [colourTag, colourValue] of ChatMarkup.getColourArray(color))
      if (colourTag === tag) return ChatMarkup.toHexColor(colourValue);
    return null;
  }
  static applyColourToChat(text, color) {
    for (let [colourTag, colourValue] of ChatMarkup.getColourArray(color))
      if (text.indexOf(`@${colourTag}@`) === 0) {
        let remainder = text.substring(colourTag.length + 2);
        if (remainder.charAt(0) === " ") {
          remainder = remainder.substring(1);
        }
        return `<font color="${ChatMarkup.toHexColor(colourValue)}">${remainder}</font>`;
      }
    return text;
  }
  static tokenize(text) {
    let tokens = [];
    let currentToken = "";
    let insideMarkup = false;
    for (let i = 0; i < text.length; i++) {
      let char = text.charAt(i);
      if (char === "[") {
        if (currentToken.length > 0) {
          tokens.push(currentToken);
          currentToken = "";
        }
        insideMarkup = true;
        currentToken += char;
      } else {
        if (char === "]" && insideMarkup) {
          currentToken += char;
          tokens.push(currentToken);
          currentToken = "";
          insideMarkup = false;
        } else {
          currentToken += char;
        }
      }
    }
    if (currentToken.length > 0) {
      tokens.push(currentToken);
    }
    return tokens;
  }
  static hasTableTabMarkup(text) {
    for (let token of this.tokenize(text)) if (this.isOpeningTableTabToken(token)) return true;
    return false;
  }
  static escapeTableTabMarker(text) {
    return text == null ? null : text.split(this.TABLE_TAB_MARKER).join(this.ESCAPED_TABLE_TAB_MARKER);
  }
  static applyToElements(text, color, escapeTableTabs = false) {
    if (text.length === 0) return "";
    if (escapeTableTabs) {
      text = this.escapeTableTabMarker(text);
    }
    let tokens = ChatMarkup.tokenize(text);
    let openTags = [];
    for (let i = 0; i < tokens.length; i++) {
      let token = tokens[i];
      if (this.isMarkupToken(token)) {
        let tag = token.substring(1, token.length - 1).toLowerCase();
        let isClosing = tag.charAt(0) === "/";
        if (escapeTableTabs && this.isOpeningTableTabToken(token)) {
          this.trimHorizontalWhitespaceAroundTab(tokens, i);
          tokens[i] = this.TABLE_TAB_MARKER;
        } else if (isClosing) {
          tag = tag.substring(1);
          if (openTags.length > 0 && openTags[openTags.length - 1]?.tag === tag) {
            let openTag = openTags.pop();
            if (tag === "b" || tag === "i" || tag === "u") {
              tokens[openTag.index] = `<${tag}>`;
              tokens[i] = `</${tag}>`;
            } else {
              let hexColorForTag = ChatMarkup.getHexColorForTag(tag, color);
              if (hexColorForTag != null) {
                tokens[openTag.index] = `<font color="${hexColorForTag}">`;
                tokens[i] = "</font>";
              }
            }
          }
        } else if (tag === "b" || tag === "i" || tag === "u" || ChatMarkup._ra9d7927d45928c.includes(tag)) {
          openTags.push({ tag, index: i });
        }
      }
    }
    return tokens.join("");
  }
  static isMarkupToken(token) {
    return (
      token.charAt(0) === "[" &&
      token.charAt(token.length - 1) === "]" &&
      (token.charAt(1) === "/" || (token.length > 2 && token.length <= 10))
    );
  }
  static isOpeningTableTabToken(token) {
    return (
      this.isMarkupToken(token) &&
      token.charAt(1) !== "/" &&
      token.substring(1, token.length - 1).toLowerCase() === this.TABLE_TAB_TAG
    );
  }
  static trimHorizontalWhitespaceAroundTab(tokens, index) {
    if (index > 0) {
      tokens[index - 1] = String(tokens[index - 1]).replace(this.TRAILING_WHITESPACE, "");
    }
    if (index + 1 < tokens.length) {
      tokens[index + 1] = String(tokens[index + 1]).replace(this.LEADING_WHITESPACE, "");
    }
  }
};
