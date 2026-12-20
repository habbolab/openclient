var HtmlTextParser = class HtmlTextParser {
  static {
    __name(this, "HtmlTextParser");
  }
  static createEmptyRunState() {
    return { bold: null, italic: null, underline: null, color: null, href: null, cssClass: null, selectors: [] };
  }
  static parseHtmlText(html, styleSheet = null) {
    let openTags = [];
    let linkRanges = [];
    let images = [];
    let text = "";
    let runs = [];
    let runState = { ...HtmlTextParser.createEmptyRunState() };
    let hasFormatting = false;
    for (let token of html.match(/<[^>]+>|[^<]+/g) ?? []) {
      if (token.startsWith("<")) {
        let tagMatch = /^<\s*(\/)?\s*([a-z0-9]+)([^>]*)>$/i.exec(token);
        if (tagMatch == null) continue;
        let isClosing = tagMatch[1] === "/";
        let tagName = tagMatch[2].toLowerCase();
        let style = styleSheet?.getStyle(tagName);
        let attributes = tagMatch[3] ?? "";
        let classMatch = /\bclass\s*=\s*['"]([^'"]+)['"]/i.exec(attributes);
        let selectors = [tagName];
        let cssClass = classMatch?.[1] ?? null;
        if (cssClass != null) {
          selectors.push(`.${cssClass}`);
          selectors.push(`${tagName}.${cssClass}`);
        }
        if (!isClosing && tagName === "img") {
          let readAttribute = __name((name) => {
            let match = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(
              attributes.replace(/\/\s*$/, ""),
            );
            return match == null ? null : HtmlTextParser.decodeHtmlEntities(match[1] ?? match[2] ?? match[3] ?? "");
          }, "attribute");
          let readNumberAttribute = __name((name) => {
            let rawValue = readAttribute(name);
            let number = rawValue == null || rawValue.trim() === "" ? NaN : Number(rawValue);
            return Number.isFinite(number) && number >= 0 ? number : null;
          }, "numberAttribute");
          let src = readAttribute("src");
          if (src) {
            images.push({
              start: text.length,
              src,
              width: readNumberAttribute("width"),
              height: readNumberAttribute("height"),
              align: readAttribute("align")?.toLowerCase() === "right" ? "right" : "left",
              hspace: readNumberAttribute("hspace") ?? 8,
              vspace: readNumberAttribute("vspace") ?? 8,
            });
            hasFormatting = true;
          }
          continue;
        }
        if (!isClosing && tagName === "br") {
          hasFormatting = true;
          let length = text.length;
          text += `
`;
          runs.push(HtmlTextParser.createLineBreakRun(runState, length));
          continue;
        }
        if (!isClosing && tagName === "p") {
          hasFormatting = true;
          let paragraphState = { ...runState, cssClass: cssClass ?? runState.cssClass, selectors };
          openTags.push({ tag: tagName, state: { ...runState }, breaksLineOnClose: true });
          runState = paragraphState;
          continue;
        }
        if (isClosing) {
          for (let i = openTags.length - 1; i >= 0; i--)
            if (openTags[i].tag === tagName) {
              if (openTags[i].breaksLineOnClose) {
                let length = text.length;
                text += `
`;
                runs.push(HtmlTextParser.createLineBreakRun(runState, length));
              }
              runState = { ...openTags[i].state };
              openTags.splice(i, 1);
              break;
            }
          continue;
        }
        if (
          cssClass != null ||
          style != null ||
          tagName === "span" ||
          tagName === "h1" ||
          tagName === "h2" ||
          tagName === "h3"
        ) {
          hasFormatting = true;
        }
        let breaksLineOnClose =
          style != null &&
          !["a", "b", "i", "u", "font", "span", "textformat"].includes(tagName) &&
          style.display?.toLowerCase() !== "inline";
        switch ((openTags.push({ tag: tagName, state: { ...runState }, breaksLineOnClose }), tagName)) {
          case "b":
          case "strong":
            hasFormatting = true;
            runState.bold = true;
            break;
          case "i":
          case "em":
            hasFormatting = true;
            runState.italic = true;
            break;
          case "u":
            hasFormatting = true;
            runState.underline = true;
            break;
          case "font": {
            let colorMatch = /\bcolor\s*=\s*['"]?([^'"\s>]+)['"]?/i.exec(attributes);
            if (colorMatch != null) {
              hasFormatting = true;
              runState.color = HtmlTextParser.parseHexColor(colorMatch[1]);
            }
            break;
          }
          case "a": {
            let hrefMatch = /\bhref\s*=\s*['"]([^'"]+)['"]/i.exec(attributes);
            hasFormatting = true;
            runState.href =
              hrefMatch == null ? null : hrefMatch[1].startsWith("event:") ? hrefMatch[1].slice(6) : hrefMatch[1];
            break;
          }
        }
        if (cssClass != null) {
          runState.cssClass = cssClass;
        }
        runState.selectors = selectors;
        continue;
      }
      let decodedText = HtmlTextParser.decodeHtmlEntities(token);
      if (decodedText.length === 0) continue;
      let length = text.length;
      text += decodedText;
      runs.push({
        text: decodedText,
        start: length,
        end: length + decodedText.length,
        bold: runState.bold,
        italic: runState.italic,
        underline: runState.underline,
        color: runState.color,
        href: runState.href,
        cssClass: runState.cssClass,
        selectors: [...runState.selectors],
      });
      if (runState.href != null) {
        linkRanges.push({ start: length, end: length + decodedText.length, href: runState.href });
      }
    }
    return { text, linkRanges, runs, hasFormatting, images };
  }
  static resolveRunStyles(runs, text, defaultStyle, styleSheet) {
    return runs == null || runs.length === 0
      ? [{ text, start: 0, end: text.length, style: defaultStyle }]
      : runs.map((run) => {
          let colorValue = HtmlTextParser.lookupStyleProperty(run, "color", styleSheet);
          let textDecoration = HtmlTextParser.lookupStyleProperty(run, "textDecoration", styleSheet);
          let fontWeight = HtmlTextParser.lookupStyleProperty(run, "fontWeight", styleSheet);
          let fontStyle = HtmlTextParser.lookupStyleProperty(run, "fontStyle", styleSheet);
          let fontSize = HtmlTextParser.lookupStyleProperty(run, "fontSize", styleSheet);
          let fontFamily = HtmlTextParser.lookupStyleProperty(run, "fontFamily", styleSheet);
          let leading = HtmlTextParser.lookupStyleProperty(run, "leading", styleSheet);
          return {
            text: run.text,
            start: run.start,
            end: run.end,
            style: {
              bold: run.bold ?? HtmlTextParser.parseFontWeightBold(fontWeight) ?? defaultStyle.bold,
              italic: run.italic ?? HtmlTextParser.parseFontStyleItalic(fontStyle) ?? defaultStyle.italic,
              underline: run.underline ?? (textDecoration === "underline" ? true : defaultStyle.underline),
              color:
                run.color ??
                (colorValue != null
                  ? (HtmlTextParser.parseHexColor(colorValue) ?? defaultStyle.color)
                  : defaultStyle.color),
              href: run.href,
              cssClass: run.cssClass,
              fontFamily: HtmlTextParser.parseFirstFontFamily(fontFamily) ?? defaultStyle.fontFamily,
              fontSize: HtmlTextParser.parsePixelValue(fontSize) ?? defaultStyle.fontSize,
              leading: HtmlTextParser.parsePixelValue(leading) ?? defaultStyle.leading,
            },
          };
        });
  }
  static decodeHtmlEntities(html) {
    return html
      .replace(/&nbsp;/gi, " ")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&amp;/gi, "&");
  }
  static createLineBreakRun(runState, start) {
    return {
      text: `
`,
      start,
      end: start + 1,
      bold: runState.bold,
      italic: runState.italic,
      underline: runState.underline,
      color: runState.color,
      href: runState.href,
      cssClass: runState.cssClass,
      selectors: [...runState.selectors],
    };
  }
  static lookupStyleProperty(run, property, styleSheet) {
    if (styleSheet == null) return null;
    let tagSelector =
      run.selectors.find(
        (selector) => !selector.startsWith(".") && !selector.includes(":") && !selector.includes("."),
      ) ?? null;
    let classSelector = run.cssClass == null ? null : `.${run.cssClass}`;
    let tagClassSelector = tagSelector == null || run.cssClass == null ? null : `${tagSelector}.${run.cssClass}`;
    let linkSelector = run.href == null ? null : tagSelector == null ? "a:link" : `${tagSelector}:link`;
    return (
      (tagClassSelector == null ? null : (styleSheet.getStyle(tagClassSelector)?.[property] ?? null)) ??
      (classSelector == null ? null : (styleSheet.getStyle(classSelector)?.[property] ?? null)) ??
      (linkSelector == null ? null : (styleSheet.getStyle(linkSelector)?.[property] ?? null)) ??
      (run.href == null ? null : (styleSheet.getStyle("a:link")?.[property] ?? null)) ??
      (tagSelector == null ? null : (styleSheet.getStyle(tagSelector)?.[property] ?? null)) ??
      null
    );
  }
  static parsePixelValue(value) {
    if (value == null) return null;
    let match = /^\s*(-?\d+(?:\.\d+)?)\s*(px)?\s*$/i.exec(value);
    if (match == null) return null;
    let pixels = Number(match[1]);
    return Number.isFinite(pixels) ? pixels : null;
  }
  static parseFontWeightBold(value) {
    if (value == null) return null;
    let weight = value.trim().toLowerCase();
    if (weight === "bold" || weight === "bolder") return true;
    if (weight === "normal" || weight === "lighter") return false;
    let numericWeight = Number(weight);
    return Number.isFinite(numericWeight) ? numericWeight >= 600 : null;
  }
  static parseFontStyleItalic(value) {
    if (value == null) return null;
    let style = value.trim().toLowerCase();
    return style === "italic" || style === "oblique" ? true : style === "normal" ? false : null;
  }
  static parseFirstFontFamily(value) {
    if (value == null) return null;
    let family =
      value
        .split(",")[0]
        ?.trim()
        .replace(/^['"]|['"]$/g, "") ?? "";
    return family.length > 0 ? family : null;
  }
  static parseHexColor(value) {
    let trimmed = value.trim();
    return /^#?[0-9a-f]{6}$/i.test(trimmed) ? Number.parseInt(trimmed.replace(/^#/, ""), 16) : null;
  }
};
