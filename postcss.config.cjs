module.exports = {
  plugins: [
    require("./scripts/postcss-utopia-alias.cjs"),
    require("postcss-utopia"),
    require("postcss-import"),
    require("postcss-nested").default,
    require("autoprefixer"),
    require("postcss-media-minmax"),
    require("postcss-sort-media-queries"),
    require("postcss-combine-duplicated-selectors").default(),
    // TODO: Check if this works
    // require('postcss-combine-media-query'),
    require("cssnano")({
      preset: require("cssnano/presets/advanced"),
      disable: ["reduceIdents", "discardUnused", "zindex"],
    }),
  ],
};
