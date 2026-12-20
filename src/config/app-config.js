export const currency = Object.freeze({
  code: "ILS",
  symbol: "₪",
  precision: 2,
});
export const locales = { en: "en-IL", ar: "ar-PS" };
export const choices = {
  language: ["en", "ar"],
  theme: ["system", "light", "dark"],
  expenseView: ["table", "cards"],
  density: ["comfortable", "compact"],
  sidebar: ["expanded", "collapsed"],
};
export const storagePrefix = "masroof.preferences.";
