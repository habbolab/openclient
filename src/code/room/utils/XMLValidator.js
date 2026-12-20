var XMLValidator = class XMLValidator {
  static {
    __name(this, "XMLValidator");
  }
  static checkRequiredAttributes(xml, attributes) {
    if (xml == null || attributes == null) return false;
    let source = XMLValidator.xmlSourceText(xml);
    if (source != null) {
      let tagMatch = source.match(/<([A-Za-z_][^>\s/]*)\s+([^>]*)>/);
      if (tagMatch == null) return false;
      let attributeText = tagMatch[2] ?? "";
      for (let attribute of attributes) {
        let escaped = String(attribute).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (!new RegExp(`\\b${escaped}\\s*=`, "u").test(attributeText)) return false;
      }
      return true;
    }
    return Array.isArray(xml) && xml.length > 0 ? XMLValidator.checkRequiredAttributes(xml[0], attributes) : false;
  }
  static xmlSourceText(value) {
    if (typeof value == "string") return value;
    if (value != null && typeof value == "object") {
      if ("toXMLString" in value && typeof value.toXMLString == "function") return String(value.toXMLString());
      if ("toString" in value && typeof value.toString == "function") return String(value.toString());
    }
    return null;
  }
};
