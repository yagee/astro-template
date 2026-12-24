const valueParser = require("postcss-value-parser");

// Keep Utopia's compact arguments while using a valid CSS function name.
module.exports = () => ({
  postcssPlugin: "postcss-utopia-alias",
  Declaration(declaration) {
    if (!declaration.value.includes("utopia-clamp(")) return;

    const value = valueParser(declaration.value);
    let changed = false;
    value.walk((node) => {
      if (node.type === "function" && node.value === "utopia-clamp") {
        node.value = "utopia.clamp";
        changed = true;
      }
    });
    if (changed) declaration.value = value.toString();
  },
});
module.exports.postcss = true;
