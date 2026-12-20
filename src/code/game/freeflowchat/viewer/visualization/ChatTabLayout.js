var ChatTabLayout = class {
  static {
    __name(this, "ChatTabLayout");
  }
  static COLUMN_GAP = 8;
  static LITERAL_TAB_SPACES = "    ";
  static MEASUREMENT_GUARD_BASE = "|";
  static apply(textField, htmlText, textFormat, styleSheet, width, fontSizeScale, tableTabMarkupEnabled) {
    width |= 0;
    if (!tableTabMarkupEnabled) {
      if (textFormat.tabStops == null) {
        textFormat.tabStops = [];
      }
      this.configureTextField(textField, textFormat, styleSheet, width, true);
      textField.htmlText = htmlText;
      return;
    }
    let normalizedText = htmlText
      .split("	")
      .join(this.LITERAL_TAB_SPACES)
      .replace(
        /\r\n?/g,
        `
`,
      );
    let layout = this.calculateLayout(textField, normalizedText, textFormat, styleSheet, width, fontSizeScale);
    textFormat.tabStops = layout.tabStops;
    this.configureTextField(textField, textFormat, styleSheet, width, true);
    textField.htmlText = this.createRenderedHtml(normalizedText, layout.terminalRows);
  }
  static calculateLayout(textField, text, textFormat, styleSheet, width, fontSizeScale) {
    let rowCells = [];
    let allCells = [];
    for (let line of text.split(`
`)) {
      let cells = line.split(ChatMarkup.TABLE_TAB_MARKER);
      rowCells.push(cells);
      for (let cell of cells) allCells.push(cell);
    }
    let measurementGuard = this.createMeasurementGuard(text);
    let measurementHtml =
      allCells.join(
        measurementGuard +
          `
`,
      ) + measurementGuard;
    textFormat.tabStops = [];
    this.configureTextField(textField, textFormat, styleSheet, width, false);
    textField.htmlText = measurementHtml;
    let columnWidths = [];
    let terminalRows = [];
    let cellIndex = 0;
    for (let i = 0; i < rowCells.length; i++) {
      let cells = rowCells[i];
      for (let j = 0; j < cells.length; j++) {
        let cellWidth = this.getCellWidth(textField, cellIndex, measurementGuard);
        if (j < cells.length - 1 && (columnWidths[j] == null || cellWidth > columnWidths[j])) {
          columnWidths[j] = cellWidth;
        }
        if (j === cells.length - 1 && cells.length > 1) {
          terminalRows[i] = !this.hasVisibleContent(textField, cellIndex, measurementGuard);
        }
        cellIndex++;
      }
    }
    let columnGap = Math.max(1, Math.round(this.COLUMN_GAP * fontSizeScale)) | 0;
    let tabStop = 0;
    let tabStops = [];
    for (let columnWidth of columnWidths) {
      tabStop = (tabStop + (Math.ceil(Number(columnWidth)) | 0) + columnGap) | 0;
      tabStops.push(tabStop);
    }
    return { tabStops, terminalRows };
  }
  static createMeasurementGuard(text) {
    let guard = this.MEASUREMENT_GUARD_BASE;
    for (; text.indexOf(guard) !== -1;) guard += this.MEASUREMENT_GUARD_BASE;
    return guard;
  }
  static getCellWidth(textField, lineIndex, guard) {
    let lineOffset = textField.getLineOffset(lineIndex);
    let guardIndex = textField.getLineText(lineIndex).lastIndexOf(guard);
    let charBoundaries = textField.getCharBoundaries(lineOffset + guardIndex);
    let lineMetrics = textField.getLineMetrics(lineIndex);
    return charBoundaries != null ? Math.max(0, charBoundaries.x - lineMetrics.x) : Math.max(0, lineMetrics.width);
  }
  static hasVisibleContent(textField, lineIndex, guard) {
    let lineText = textField.getLineText(lineIndex);
    return lineText.substring(0, lineText.lastIndexOf(guard)).search(/[^ \t]/) !== -1;
  }
  static createRenderedHtml(text, terminalRows) {
    return text
      .split(
        `
`,
      )
      .map((line, lineIndex) => {
        if (terminalRows[lineIndex]) {
          let markerIndex = line.lastIndexOf(ChatMarkup.TABLE_TAB_MARKER);
          line = line.substring(0, markerIndex) + line.substring(markerIndex + ChatMarkup.TABLE_TAB_MARKER.length);
        }
        return line.split(ChatMarkup.TABLE_TAB_MARKER).join("	");
      }).join(`
`);
  }
  static configureTextField(textField, textFormat, styleSheet, width, wordWrap) {
    textField.styleSheet = null;
    textField.defaultTextFormat = textFormat;
    textField.styleSheet = styleSheet;
    textField.width = width;
    textField.wordWrap = wordWrap;
  }
};
