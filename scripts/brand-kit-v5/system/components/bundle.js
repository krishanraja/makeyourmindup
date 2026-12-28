/* @ds-bundle: {"format":4,"namespace":"MakeyourmindupDesignSystem_c95a6b","components":[{"name":"Header"},{"name":"Footer"},{"name":"Sheet"},{"name":"Bill"},{"name":"Button"},{"name":"Link"},{"name":"Field"},{"name":"Mark"},{"name":"RuledRow"},{"name":"Evidence"},{"name":"UnitBars"},{"name":"SignUp"}]} */
var MakeyourmindupDesignSystem_c95a6b = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.tsx
  var index_exports = {};
  __export(index_exports, {
    Bill: () => Bill2,
    Button: () => Button,
    Evidence: () => Evidence,
    Field: () => Field,
    Footer: () => Footer,
    Header: () => Header,
    Link: () => Link,
    Mark: () => Mark,
    RuledRow: () => RuledRow,
    SHEETS: () => SHEETS,
    Sheet: () => Sheet,
    SignUp: () => SignUp,
    UnitBars: () => UnitBars,
    linesOf: () => linesOf
  });

  // src/react.js
  var R = window.React;
  var react_default = R;
  var Fragment = R.Fragment;

  // ../../apps/cover/lib/anton-widths.json
  var anton_widths_default = { above: { "(": 0.0308, ")": 0.0308, "[": 0.0308, "]": 0.0308, "`": 0.1143, "{": 0.0308, "|": 0.0942, "}": 0.0308, "¦": 0.0942, "¨": 0.0669, ª: 0.1157, "²": 0.0371, "³": 0.0371, "´": 0.1143, "¹": 0.0342, º: 0.1157, À: 0.2412, Á: 0.2412, Â: 0.2412, Ã: 0.2124, Ä: 0.1938, Å: 0.3691, È: 0.2412, É: 0.2412, Ê: 0.2412, Ë: 0.1938, Ì: 0.2412, Í: 0.2412, Î: 0.2412, Ï: 0.1938, Ñ: 0.2124, Ò: 0.2412, Ó: 0.2412, Ô: 0.2412, Õ: 0.2124, Ö: 0.1938, Ø: 0.1172, Ù: 0.2412, Ú: 0.2412, Û: 0.2412, Ü: 0.1938, Ý: 0.2412, Ā: 0.1328, Ă: 0.2173, Ć: 0.2412, Ĉ: 0.2412, Ċ: 0.1904, Č: 0.2412, Ď: 0.2412, Ē: 0.1328, Ĕ: 0.2173, Ė: 0.1904, Ě: 0.2412, Ĝ: 0.2412, Ğ: 0.2173, Ġ: 0.1904, Ĥ: 0.2412, Ĩ: 0.2134, Ī: 0.1328, Ĭ: 0.2173, İ: 0.1904, Ĵ: 0.2412, Ĺ: 0.2412, Ń: 0.2412, Ň: 0.2412, Ō: 0.1328, Ŏ: 0.2173, Ő: 0.314, Ŕ: 0.2412, Ř: 0.2412, Ś: 0.2412, Ŝ: 0.2412, Š: 0.2412, Ť: 0.2412, Ũ: 0.2124, Ū: 0.1328, Ŭ: 0.2173, Ů: 0.3691, Ű: 0.314, Ŵ: 0.2412, Ŷ: 0.2412, Ÿ: 0.1938, Ź: 0.2412, Ż: 0.1904, Ž: 0.2412 }, advance: { " ": 0.2344, "!": 0.229, '"': 0.4629, "#": 0.5464, $: 0.4619, "%": 1.0566, "&": 0.52, "'": 0.2319, "(": 0.291, ")": 0.291, "*": 0.4521, "+": 0.3555, ",": 0.2363, "-": 0.311, ".": 0.2285, "/": 0.4053, "0": 0.4941, "1": 0.3306, "2": 0.4941, "3": 0.4941, "4": 0.4941, "5": 0.4941, "6": 0.4941, "7": 0.4941, "8": 0.4941, "9": 0.4941, ":": 0.2417, ";": 0.2451, "<": 0.3213, "=": 0.311, ">": 0.3213, "?": 0.4922, "@": 0.8643, A: 0.4854, B: 0.4785, C: 0.4741, D: 0.4932, E: 0.4116, F: 0.3989, G: 0.4849, H: 0.499, I: 0.2266, J: 0.4663, K: 0.4722, L: 0.3975, M: 0.7461, N: 0.498, O: 0.4863, P: 0.4722, Q: 0.4937, R: 0.4766, S: 0.4614, T: 0.3955, U: 0.4736, V: 0.4692, W: 0.7119, X: 0.4839, Y: 0.4463, Z: 0.4102, "[": 0.3179, "\\": 0.4053, "]": 0.3179, "^": 0.4736, _: 0.3652, "`": 0.3174, a: 0.4834, b: 0.5015, c: 0.4912, d: 0.498, e: 0.4883, f: 0.2803, g: 0.5039, h: 0.5054, i: 0.2432, j: 0.2627, k: 0.4907, l: 0.248, m: 0.7583, n: 0.4985, o: 0.4966, p: 0.5015, q: 0.498, r: 0.3467, s: 0.4746, t: 0.3052, u: 0.499, v: 0.4609, w: 0.6963, x: 0.459, y: 0.4609, z: 0.3857, "{": 0.3398, "|": 0.2163, "}": 0.3403, "~": 0.4927, " ": 0.2344, "¡": 0.2266, "¢": 0.4814, "£": 0.4736, "¤": 0.4883, "¥": 0.4629, "¦": 0.2222, "§": 0.4492, "¨": 0.4766, "©": 0.6748, ª: 0.3921, "«": 0.5781, "¬": 0.4038, "­": 0.293, "®": 0.6748, "¯": 0.3564, "°": 0.3887, "±": 0.3584, "²": 0.3071, "³": 0.3086, "´": 0.3174, µ: 0.4897, "¶": 0.4976, "·": 0.2344, "¸": 0.2812, "¹": 0.2119, º: 0.397, "»": 0.5781, "¼": 0.814, "½": 0.7261, "¾": 0.8545, "¿": 0.4927, À: 0.4854, Á: 0.4854, Â: 0.4854, Ã: 0.4854, Ä: 0.4854, Å: 0.4854, Æ: 0.6401, Ç: 0.4741, È: 0.4116, É: 0.4116, Ê: 0.4116, Ë: 0.4116, Ì: 0.2266, Í: 0.2266, Î: 0.2266, Ï: 0.2266, Ð: 0.4932, Ñ: 0.498, Ò: 0.4863, Ó: 0.4863, Ô: 0.4863, Õ: 0.4863, Ö: 0.4863, "×": 0.3467, Ø: 0.4863, Ù: 0.4736, Ú: 0.4736, Û: 0.4736, Ü: 0.4736, Ý: 0.4463, Þ: 0.4624, ß: 0.4917, à: 0.4834, á: 0.4834, â: 0.4834, ã: 0.4834, ä: 0.4834, å: 0.4834, æ: 0.731, ç: 0.4912, è: 0.4883, é: 0.4883, ê: 0.4883, ë: 0.4883, ì: 0.2354, í: 0.2354, î: 0.2354, ï: 0.2354, ð: 0.5034, ñ: 0.4985, ò: 0.4966, ó: 0.4966, ô: 0.4966, õ: 0.4966, ö: 0.4966, "÷": 0.334, ø: 0.4966, ù: 0.499, ú: 0.499, û: 0.499, ü: 0.499, ý: 0.4609, þ: 0.4917, ÿ: 0.4609, Ā: 0.4854, ā: 0.4834, Ă: 0.4854, ă: 0.4834, Ą: 0.4854, ą: 0.4834, Ć: 0.4741, ć: 0.4912, Ĉ: 0.4741, ĉ: 0.4912, Ċ: 0.4741, ċ: 0.4912, Č: 0.4741, č: 0.4912, Ď: 0.4932, ď: 0.6562, Đ: 0.4932, đ: 0.498, Ē: 0.4116, ē: 0.4883, Ĕ: 0.4116, ĕ: 0.4883, Ė: 0.4116, ė: 0.4883, Ę: 0.4116, ę: 0.4883, Ě: 0.4116, ě: 0.4883, Ĝ: 0.4849, ĝ: 0.5039, Ğ: 0.4849, ğ: 0.5039, Ġ: 0.4849, ġ: 0.5039, Ģ: 0.4849, ģ: 0.5039, Ĥ: 0.499, ĥ: 0.5054, Ħ: 0.5083, ħ: 0.5054, Ĩ: 0.2266, ĩ: 0.2354, Ī: 0.2266, ī: 0.2354, Ĭ: 0.2266, ĭ: 0.2354, Į: 0.2266, į: 0.2432, İ: 0.2266, ı: 0.2354, Ĳ: 0.6929, ĳ: 0.5059, Ĵ: 0.4663, ĵ: 0.2627, Ķ: 0.4722, ķ: 0.4907, ĸ: 0.4927, Ĺ: 0.3975, ĺ: 0.248, Ļ: 0.3975, ļ: 0.248, Ľ: 0.3975, ľ: 0.4033, Ŀ: 0.4512, ŀ: 0.4082, Ł: 0.4165, ł: 0.2881, Ń: 0.498, ń: 0.4985, Ņ: 0.498, ņ: 0.4985, Ň: 0.498, ň: 0.4985, ŉ: 0.4985, Ŋ: 0.4912, ŋ: 0.4985, Ō: 0.4863, ō: 0.4966, Ŏ: 0.4863, ŏ: 0.4966, Ő: 0.4863, ő: 0.4966, Œ: 0.6494, œ: 0.7388, Ŕ: 0.4766, ŕ: 0.3467, Ŗ: 0.4766, ŗ: 0.3467, Ř: 0.4766, ř: 0.3467, Ś: 0.4614, ś: 0.4746, Ŝ: 0.4614, ŝ: 0.4746, Ş: 0.4614, ş: 0.4746, Š: 0.4614, š: 0.4746, Ţ: 0.3955, ţ: 0.3052, Ť: 0.3955, ť: 0.3828, Ŧ: 0.3955, ŧ: 0.3052, Ũ: 0.4736, ũ: 0.499, Ū: 0.4736, ū: 0.499, Ŭ: 0.4736, ŭ: 0.499, Ů: 0.4736, ů: 0.499, Ű: 0.4736, ű: 0.499, Ų: 0.4736, ų: 0.499, Ŵ: 0.7119, ŵ: 0.6963, Ŷ: 0.4463, ŷ: 0.4609, Ÿ: 0.4463, Ź: 0.4102, ź: 0.3857, Ż: 0.4102, ż: 0.3857, Ž: 0.4102, ž: 0.3857, ſ: 0.2803, "–": 0.311, "‘": 0.2349, "’": 0.2319, "‚": 0.2363, "“": 0.4639, "”": 0.4629, "•": 0.3521, "…": 0.708, "€": 0.5249, "−": 0.311 }, below: { $: 0.0552, "(": 0.0918, ")": 0.0918, ",": 0.0688, "@": 0.0771, Q: 0.0913, "[": 0.0918, "]": 0.0918, _: 0.1768, "{": 0.0918, "|": 0.041, "}": 0.0918, "¡": 0.0527, "¢": 0.0796, "¦": 0.041, "¸": 0.3081, "¿": 0.063, Ç: 0.3081, Ø: 0.0908, Ą: 0.3081, Ę: 0.3081, Ģ: 0.314, Į: 0.3081, Ķ: 0.314, Ļ: 0.314, Ņ: 0.314, Ŋ: 0.2383, Ŗ: 0.314, Ş: 0.3081, Ţ: 0.3081, Ų: 0.3081, "‚": 0.1152 }, cap: 0.859375, kern: { AT: -0.0127, AV: -0.0215, AW: -0.0137, AY: -0.0234, AŦ: -0.0127, FA: -83e-4, LT: -0.0312, LV: -0.021, LW: -88e-4, LY: -0.0312, LŦ: -0.0312, PA: -0.0146, TA: -0.0127, VA: -0.0205, WA: -0.0137, YA: -0.0234, YJ: -0.0361, ŦA: -0.0127 }, lsb: { "!": 0.0269, '"': 0.0244, "#": 0.0186, $: 0.0166, "%": 0.0205, "&": 0.0171, "'": 0.0244, "(": 0.0239, ")": 0.0176, "*": 0.0176, "+": 0.0195, ",": 0.0269, "-": 0.0293, ".": 0.0269, "/": 0.0142, "0": 0.0195, "1": 0.0122, "2": 0.0283, "3": 0.019, "4": 88e-4, "5": 0.0225, "6": 0.0264, "7": 0.0342, "8": 0.0225, "9": 0.0264, ":": 0.0332, ";": 0.0322, "<": 0.0171, "=": 0.0298, ">": 0.0259, "?": 0.0234, "@": 0.0312, A: 0.0146, B: 0.0381, C: 0.0312, D: 0.0381, E: 0.0381, F: 0.0381, G: 0.0312, H: 0.0381, I: 0.0303, J: 0.0186, K: 0.0381, L: 0.0381, M: 0.0381, N: 0.0381, O: 0.0312, P: 0.0381, Q: 0.0264, R: 0.0381, S: 0.0205, T: 98e-4, U: 0.0278, V: 0.0112, W: 0.0132, X: 0.0132, Y: 49e-4, Z: 0.0156, "[": 0.0303, "\\": 0.0132, "]": 0.0171, "^": 0.0195, _: 0.0234, "`": 0.0298, "{": 0.0151, "|": 0.0303, "}": 0.0195, "~": 0.0244, "¡": 0.0269, "¢": 0.0234, "£": 0.0205, "¤": 0.022, "¥": 49e-4, "¦": 0.0332, "§": 0.0195, "¨": 0.0322, "©": 0.0166, ª: 0.0215, "«": 0.0186, "¬": 0.0181, "­": 0.0293, "®": 0.0166, "¯": 0.0195, "°": 0.0215, "±": 0.0225, "²": 0.0293, "³": 0.019, "´": 0.0444, "¶": 0.0151, "·": 0.0396, "¸": 0.0195, "¹": 0.0117, º: 0.0244, "»": 0.0283, "¼": 0.0708, "½": 0.0117, "¾": 0.0718, "¿": 0.0186, À: 0.0146, Á: 0.0146, Â: 0.0146, Ã: 0.0146, Ä: 0.0146, Å: 0.0146, Æ: -0.0215, Ç: 0.0312, È: 0.0381, É: 0.0381, Ê: -5e-4, Ë: 78e-4, Ì: -29e-4, Í: -29e-4, Î: -0.104, Ï: -0.0957, Ð: 15e-4, Ñ: 0.0381, Ò: 0.0312, Ó: 0.0312, Ô: 0.0264, Õ: 0.0312, Ö: 0.0312, "×": 0.0215, Ø: 0.0312, Ù: 0.0278, Ú: 0.0278, Û: 0.0195, Ü: 0.0278, Ý: 49e-4, Þ: 0.0303, "÷": 0.0166, Ā: 0.0146, Ă: 0.0146, Ą: 0.0146, Ć: 0.0312, Ĉ: 0.0249, Ċ: 0.0312, Č: 0.0249, Ď: 0.0288, Đ: 15e-4, Ē: 0.0381, Ĕ: 0.0269, Ė: 0.0381, Ę: 0.0381, Ě: -5e-4, Ĝ: 0.0244, Ğ: 0.0312, Ġ: 0.0312, Ģ: 0.0312, Ĥ: 0.0322, Ħ: -49e-4, Ĩ: -0.0884, Ī: -0.0435, Ĭ: -0.0767, Į: -0.0356, İ: 0.0259, Ĳ: 0.0303, Ĵ: 0.0186, Ķ: 0.0381, ĸ: 0.0352, Ĺ: 78e-4, Ļ: 0.0381, Ľ: 0.0381, Ŀ: 0.0381, Ł: -54e-4, Ń: 0.0381, Ņ: 0.0381, Ň: 0.0381, Ŋ: 0.0381, Ō: 0.0312, Ŏ: 0.0312, Ő: 0.0312, Œ: 0.0244, Ŕ: 0.0381, Ŗ: 0.0381, Ř: 0.0166, Ś: 0.0205, Ŝ: 0.0112, Ş: 0.0205, Š: 0.0112, Ţ: 98e-4, Ť: -0.0195, Ŧ: 98e-4, Ũ: 0.0278, Ū: 0.0278, Ŭ: 0.0278, Ů: 0.0278, Ű: 0.0278, Ų: 0.0278, Ŵ: 0.0132, Ŷ: 49e-4, Ÿ: 49e-4, Ź: 0.0156, Ż: 0.0156, Ž: -29e-4, "–": 0.0293, "‘": 0.0264, "’": 0.0244, "‚": 0.0269, "“": 0.0264, "”": 0.0244, "•": 0.0229, "…": 0.0269, "€": 0.0195, "−": 0.0293 }, rsb: { "!": 0.0273, '"': 0.0249, "#": 0.0181, $: 0.0171, "%": 0.0205, "&": 0.0146, "'": 0.0249, "(": 0.0176, ")": 0.0239, "*": 0.0176, "+": 0.0195, ",": 0.0269, "-": 0.0298, ".": 0.0269, "/": 0.0132, "0": 0.0195, "1": 0.0298, "2": 0.0122, "3": 0.0249, "4": 93e-4, "5": 0.0171, "6": 0.0117, "7": 0.0264, "8": 0.0225, "9": 0.0117, ":": 0.0337, ";": 0.0303, "<": 0.0259, "=": 0.0303, ">": 0.0171, "?": 0.0146, "@": 0.0283, A: 0.0146, B: 0.0186, C: 0.019, D: 0.0322, E: 0.0186, F: 0.0171, G: 0.0278, H: 0.0381, I: 0.0303, J: 0.0278, K: -88e-4, L: 0.0107, M: 0.0381, N: 0.0381, O: 0.0312, P: 0.0161, Q: 0.0176, R: 0.0186, S: 0.019, T: 98e-4, U: 0.0278, V: 0.0117, W: 0.0132, X: 0.0127, Y: 54e-4, Z: 0.0166, "[": 0.0171, "\\": 0.0142, "]": 0.0303, "^": 0.0195, _: 0.0234, "`": 0.0557, "{": 0.0171, "|": 0.0303, "}": 0.0132, "~": 24e-4, "¡": 0.0249, "¢": 0.022, "£": 0.0181, "¤": 0.0225, "¥": 0.022, "¦": 0.0332, "§": 0.022, "¨": 0.0332, "©": 0.0166, ª: 0.0283, "«": 0.0283, "¬": 0.0298, "­": 0.0117, "®": 0.0166, "¯": 0.0195, "°": 0.022, "±": 0.0195, "²": 0.0122, "³": 0.0249, "´": 0.041, "¶": 0.0303, "·": 0.0396, "¸": 0.0195, "¹": 0.0303, º: 0.0249, "»": 0.019, "¼": 0.0669, "½": 0.0122, "¾": 0.0669, "¿": 0.02, À: 0.0146, Á: 0.0146, Â: 0.0146, Ã: 0.0146, Ä: 0.0146, Å: 0.0146, Æ: 0.019, Ç: 0.019, È: 0.0186, É: 0.0186, Ê: -0.0225, Ë: -73e-4, Ì: -24e-4, Í: -24e-4, Î: -0.104, Ï: -0.0889, Ð: 0.0322, Ñ: 0.0371, Ò: 0.0312, Ó: 0.0312, Ô: 0.0254, Õ: 0.0312, Ö: 0.0312, "×": 0.0215, Ø: 0.0312, Ù: 0.0278, Ú: 0.0278, Û: 0.0195, Ü: 0.0278, Ý: 54e-4, Þ: 0.0142, "÷": 0.0166, Ā: 0.0146, Ă: 0.0146, Ą: 0.0103, Ć: 0.019, Ĉ: 0.0146, Ċ: 0.019, Č: 0.0146, Ď: 0.0298, Đ: 0.0322, Ē: 0.0186, Ĕ: 5e-4, Ė: 0.0186, Ę: 0.0186, Ě: -0.0225, Ĝ: 0.0259, Ğ: 0.0278, Ġ: 0.0278, Ģ: 0.0278, Ĥ: 0.0322, Ħ: -49e-4, Ĩ: -0.0884, Ī: -0.0474, Ĭ: -0.0811, Į: -44e-4, İ: 0.0259, Ĳ: 0.0278, Ĵ: -0.103, Ķ: -88e-4, ĸ: -0.0103, Ĺ: 0.0107, Ļ: 0.0107, Ľ: -63e-4, Ŀ: 0.0215, Ł: 0.0298, Ń: 0.0381, Ņ: 0.0381, Ň: 0.0215, Ŋ: 0.0312, Ō: 0.0312, Ŏ: 0.0312, Ő: 0.0127, Œ: 0.019, Ŕ: 0.0186, Ŗ: 0.0186, Ř: 0.0186, Ś: 0.019, Ŝ: 0.0156, Ş: 0.019, Š: 0.0156, Ţ: 98e-4, Ť: -0.0195, Ŧ: 98e-4, Ũ: 0.0278, Ū: 0.0278, Ŭ: 0.0278, Ů: 0.0278, Ű: -0.0161, Ų: 0.0278, Ŵ: 0.0132, Ŷ: 54e-4, Ÿ: 54e-4, Ź: 0.0166, Ż: 0.0166, Ž: -0.0215, "–": 0.0298, "‘": 0.0259, "’": 0.0249, "‚": 0.0269, "“": 0.0259, "”": 0.0249, "•": 0.0229, "…": 0.0269, "€": 0.0161, "−": 0.0298 } };

  // ../../apps/cover/lib/bill.ts
  var advance = anton_widths_default.advance;
  var kern = anton_widths_default.kern;
  var lsb = anton_widths_default.lsb;
  var rsb = anton_widths_default.rsb;
  var below = anton_widths_default.below;
  var above = anton_widths_default.above;
  var CAP = anton_widths_default.cap;
  var UNKNOWN = 0.6;
  var unknown = (ch) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff01-\uff60]/u.test(ch) ? 1 : UNKNOWN;
  var plain = (ch) => {
    const base = ch.normalize("NFD")[0];
    return base && base.charCodeAt(0) < 128 ? base : ch;
  };
  function measure(text) {
    const chars = [...text.toUpperCase()];
    let w = 0;
    let before = "";
    for (const ch of chars) {
      w += advance[ch] ?? advance[plain(ch)] ?? unknown(ch);
      if (before) w += kern[plain(before) + plain(ch)] ?? 0;
      before = ch;
    }
    const first = chars[0] ?? "";
    const last = chars[chars.length - 1] ?? "";
    const l = lsb[first] ?? lsb[plain(first)] ?? 0;
    return { w: Math.max(0.05, w - l - (rsb[last] ?? rsb[plain(last)] ?? 0)), l };
  }
  var JOINING = /* @__PURE__ */ new Set(["a", "an", "the", "and", "or", "but", "of", "to", "in", "on", "at", "by", "for", "with", "as", "from"]);
  var LONG_WORD = 13;
  function pieces(text) {
    return text.trim().split(/\s+/).filter(Boolean).flatMap((word) => {
      const parts = word.length >= LONG_WORD ? word.split(/(?<=[\p{L}\p{N}]-)(?=[\p{L}\p{N}])/u) : [word];
      return parts.map((t, i) => ({ t, tight: i > 0 }));
    });
  }
  var setLine = (run) => run.map((p, i) => (i && !p.tight ? " " : "") + p.t).join("");
  function* cuts(count, lines, from = 1, head = [0]) {
    if (head.length === lines) return void (yield head);
    for (let i = from; i <= count - (lines - head.length); i++) yield* cuts(count, lines, i + 1, [...head, i]);
  }
  function billLines(text, { width, target, gap, maxCap, maxLines = 6 }) {
    const words = pieces(text);
    if (!words.length) return [];
    const seen = /* @__PURE__ */ new Map();
    const run = (a, b) => {
      const key = a + ":" + b;
      let m = seen.get(key);
      if (!m) seen.set(key, m = measure(setLine(words.slice(a, b))));
      return m;
    };
    let best = null;
    for (let n = 1; n <= Math.min(maxLines, words.length); n++) {
      for (const at2 of cuts(words.length, n)) {
        let tall = 0, short = Infinity, height = gap * (n - 1), empty = 0;
        for (let i = 0; i < n; i++) {
          const full = CAP * width / run(at2[i], at2[i + 1] ?? words.length).w;
          const cap = Math.min(full, maxCap);
          height += cap;
          if (cap > tall) tall = cap;
          if (cap < short) short = cap;
          if (1 - cap / full > empty) empty = 1 - cap / full;
        }
        let hanging = 0;
        let split = 0;
        for (let i = 1; i < n; i++) {
          if (words[at2[i]].tight) split++;
          else if (JOINING.has(words[at2[i] - 1].t.toLowerCase())) hanging++;
        }
        const score = Math.abs(height - target) / target + 0.6 * (tall / short - 1) + empty + 0.08 * hanging + (split ? 0.26 + 0.04 * split : 0);
        if (!best || score < best.score - 1e-9) best = { score, at: at2 };
      }
    }
    const at = best.at;
    return at.map((start, i) => {
      const end = at[i + 1] ?? words.length;
      return { text: setLine(words.slice(start, end)), ...run(start, end), ...words[start].tight ? { tight: true } : {} };
    });
  }
  function billGap(lines, set) {
    return lines.slice(1).reduce((wide, line, i) => {
      const needed = billReach(lines[i], set).below + billReach(line, set).above;
      return needed ? Math.max(wide, needed + set.gap) : wide;
    }, set.gap);
  }
  var billSize = (line, { width, maxCap }) => Math.min(width / line.w, maxCap / CAP);
  function billReach(line, set) {
    const most = (table) => billSize(line, set) * Math.max(0, ...[...line.text.toUpperCase()].map((ch) => table[ch] ?? 0));
    return { below: most(below), above: most(above) };
  }
  var BILL = {
    /** The page's one question, across the opening sheet. */
    opening: { width: 1360, target: 324, gap: 26, maxCap: 170 },
    openingPhone: { width: 354, target: 360, gap: 12, maxCap: 110 },
    /** A story beside its photograph. */
    story: { width: 760, target: 380, gap: 18, maxCap: 110 },
    /** A story across the whole sheet. */
    storyWide: { width: 1360, target: 450, gap: 18, maxCap: 170 },
    storyPhone: { width: 354, target: 200, gap: 9, maxCap: 72 },
    /** A section's name. */
    section: { width: 1360, target: 110, gap: 10, maxCap: 110 },
    sectionPhone: { width: 354, target: 110, gap: 10, maxCap: 72 },
    /** The name of a page beside the edition (BillTitle): one line on a desk, held at the tallest capital. */
    title: { width: 1360, target: 285, gap: 0, maxCap: 285, maxLines: 1 },
    titlePhone: { width: 354, target: 150, gap: 9, maxCap: 128 },
    /** A reader's question as the name of its answer page: a few long lines on a desk, more on a phone. */
    question: { width: 1360, target: 320, gap: 20, maxCap: 205, maxLines: 3 },
    questionPhone: { width: 354, target: 240, gap: 10, maxCap: 90 },
    /** The page that is not there: its number, and its title beside it. */
    missing: { width: 850, target: 500, gap: 0, maxCap: 500 },
    missingTitle: { width: 430, target: 285, gap: 16, maxCap: 200 },
    /** The closing sheet. */
    closing: { width: 1360, target: 520, gap: 24, maxCap: 300 },
    closingPhone: { width: 354, target: 160, gap: 12, maxCap: 80 }
  };

  // ../../apps/cover/components/Bill.tsx
  function Bill({ text, set, className = "" }) {
    const lines = billLines(text, set);
    const box = { "--bill-max": (100 * set.maxCap / CAP / set.width).toFixed(3), "--bill-gap": (100 * billGap(lines, set) / set.width).toFixed(3) };
    return /* @__PURE__ */ react_default.createElement("span", { className: "bill " + className, style: box }, lines.map((line, i) => /* @__PURE__ */ react_default.createElement(Fragment, { key: i }, i > 0 && !line.tight && " ", /* @__PURE__ */ react_default.createElement("span", { className: "bill-l", style: { "--w": line.w.toFixed(4), "--l": line.l.toFixed(4) } }, line.text))));
  }

  // src/mark.json
  var mark_default = { box: "0 0 798.6947 89", parts: [["M3.80859375,0L3.80859375,-85.9375 29.98046875,-85.9375 37.20703125,-33.544921875 44.384765625,-85.9375 70.80078125,-85.9375 70.80078125,0 55.078125,0 55.078125,-61.9140625 45.21484375,0 29.78515625,0 19.3359375,-61.9140625 19.3359375,0z", "translate(-3.8086 87) scale(1 1)", 0], ["M1.46484375,0L9.765625,-85.9375 38.916015625,-85.9375 47.0703125,0 30.810546875,0 29.58984375,-13.8671875 19.23828125,-13.8671875 18.1640625,0z M20.458984375,-27.587890625L28.271484375,-27.587890625 24.51171875,-71.2890625 23.73046875,-71.2890625z", "translate(71.4004 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 20.80078125,-85.9375 20.80078125,-51.513671875 28.80859375,-85.9375 46.09375,-85.9375 36.474609375,-46.58203125 48.095703125,0 30.2734375,0 20.8984375,-41.6015625 20.8984375,0z", "translate(120.5364 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 38.18359375,-85.9375 38.18359375,-69.3359375 21.2890625,-69.3359375 21.2890625,-52.587890625 37.5,-52.587890625 37.5,-36.42578125 21.2890625,-36.42578125 21.2890625,-16.748046875 39.306640625,-16.748046875 39.306640625,0z", "translate(168.3524 87) scale(1 1)", 0], ["M14.208984375,0L14.208984375,-28.271484375 0.48828125,-85.9375 17.529296875,-85.9375 22.314453125,-56.8359375 27.099609375,-85.9375 44.091796875,-85.9375 30.419921875,-28.271484375 30.419921875,0z", "translate(222.7008 87) scale(1 1)", 0], ["M50 17a38 38 0 0 0 0 76z", "translate(259.5190 -15.9251) scale(0.99927)", 0], ["M62 27a38 38 0 0 1 0 76z", "translate(259.5190 -15.9251) scale(0.99927)", 1], ["M23.681640625,0.78125C16.52018165588379,0.78125 11.246744155883789,-1.2288413047790527 7.861328125,-5.2490234375 4.475911617279053,-9.269205093383789 2.783203125,-15.185546875 2.783203125,-22.998046875L2.783203125,-85.9375 19.482421875,-85.9375 19.482421875,-23.681640625C19.482421875,-22.249347686767578 19.563800811767578,-20.8740234375 19.7265625,-19.5556640625 19.88932228088379,-18.2373046875 20.263671875,-17.15494728088379 20.849609375,-16.30859375 21.435546875,-15.462239265441895 22.37955665588379,-15.0390625 23.681640625,-15.0390625 25.01627540588379,-15.0390625 25.9765625,-15.4541015625 26.5625,-16.2841796875 27.1484375,-17.1142578125 27.5146484375,-18.196613311767578 27.6611328125,-19.53125 27.8076171875,-20.86588478088379 27.880859375,-22.249347686767578 27.880859375,-23.681640625L27.880859375,-85.9375 44.580078125,-85.9375 44.580078125,-22.998046875C44.580078125,-15.185546875 42.887367248535156,-9.269205093383789 39.501953125,-5.2490234375 36.11653518676758,-1.2288413047790527 30.843097686767578,0.78125 23.681640625,0.78125z", "translate(363.1735 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 30.17578125,-85.9375C34.5703125,-85.9375 37.890625,-84.9365234375 40.13671875,-82.9345703125 42.3828125,-80.9326171875 43.888343811035156,-78.13313293457031 44.6533203125,-74.5361328125 45.41829299926758,-70.93912506103516 45.80078125,-66.71549224853516 45.80078125,-61.865234375 45.80078125,-57.177734375 45.206703186035156,-53.434242248535156 44.0185546875,-50.634765625 42.83040237426758,-47.83528518676758 40.592445373535156,-45.8984375 37.3046875,-44.82421875 40.006507873535156,-44.27083206176758 41.90266799926758,-42.92805862426758 42.9931640625,-40.7958984375 44.083656311035156,-38.663734436035156 44.62890625,-35.904945373535156 44.62890625,-32.51953125L44.62890625,0 27.685546875,0 27.685546875,-33.642578125C27.685544967651367,-36.149085998535156 27.172849655151367,-37.70344924926758 26.1474609375,-38.3056640625 25.122068405151367,-38.907875061035156 23.470050811767578,-39.208984375 21.19140625,-39.208984375L21.19140625,0z M21.2890625,-54.1015625L25.439453125,-54.1015625C27.815753936767578,-54.1015625 29.003904342651367,-56.689453125 29.00390625,-61.865234375 29.003904342651367,-65.21809387207031 28.743488311767578,-67.41535949707031 28.22265625,-68.45703125 27.70182228088379,-69.49869537353516 26.72525978088379,-70.01953125 25.29296875,-70.01953125L21.2890625,-70.01953125z", "translate(411.1365 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 29.98046875,-85.9375 37.20703125,-33.544921875 44.384765625,-85.9375 70.80078125,-85.9375 70.80078125,0 55.078125,0 55.078125,-61.9140625 45.21484375,0 29.78515625,0 19.3359375,-61.9140625 19.3359375,0z", "translate(468.6587 87) scale(1 1)", 0], ["M3.02734375,0L3.02734375,-85.9375 19.62890625,-85.9375 19.62890625,0z", "translate(543.8677 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 21.484375,-85.9375 29.39453125,-44.775390625 29.39453125,-85.9375 45.99609375,-85.9375 45.99609375,0 29.19921875,0 20.60546875,-42.96875 20.60546875,0z", "translate(567.1237 87) scale(1 1)", 0], ["M3.80859375,0L3.80859375,-85.9375 27.44140625,-85.9375C33.62630081176758,-85.9375 38.28125,-84.22037506103516 41.40625,-80.7861328125 44.53125,-77.35188293457031 46.09375,-72.33072662353516 46.09375,-65.72265625L46.09375,-25.48828125C46.09375,-17.35025978088379 44.669593811035156,-11.067708015441895 41.8212890625,-6.640625 38.97298049926758,-2.2135417461395264 33.984375,0 26.85546875,0z M21.09375,-15.185546875L24.072265625,-15.185546875C27.229816436767578,-15.185546875,28.80859375,-16.71549415588379,28.80859375,-19.775390625L28.80859375,-64.111328125C28.80859375,-66.97590637207031 28.426105499267578,-68.8232421875 27.6611328125,-69.6533203125 26.896156311035156,-70.4833984375 25.341794967651367,-70.8984375 22.998046875,-70.8984375L21.09375,-70.8984375z", "translate(617.5287 87) scale(1 1)", 0], ["M1.416015625,0L21.435546875,-86.279296875 39.208984375,-86.279296875 19.140625,0z", "translate(670.5179 87) scale(0.78 1)", 0], ["M23.681640625,0.78125C16.52018165588379,0.78125 11.246744155883789,-1.2288413047790527 7.861328125,-5.2490234375 4.475911617279053,-9.269205093383789 2.783203125,-15.185546875 2.783203125,-22.998046875L2.783203125,-85.9375 19.482421875,-85.9375 19.482421875,-23.681640625C19.482421875,-22.249347686767578 19.563800811767578,-20.8740234375 19.7265625,-19.5556640625 19.88932228088379,-18.2373046875 20.263671875,-17.15494728088379 20.849609375,-16.30859375 21.435546875,-15.462239265441895 22.37955665588379,-15.0390625 23.681640625,-15.0390625 25.01627540588379,-15.0390625 25.9765625,-15.4541015625 26.5625,-16.2841796875 27.1484375,-17.1142578125 27.5146484375,-18.196613311767578 27.6611328125,-19.53125 27.8076171875,-20.86588478088379 27.880859375,-22.249347686767578 27.880859375,-23.681640625L27.880859375,-85.9375 44.580078125,-85.9375 44.580078125,-22.998046875C44.580078125,-15.185546875 42.887367248535156,-9.269205093383789 39.501953125,-5.2490234375 36.11653518676758,-1.2288413047790527 30.843097686767578,0.78125 23.681640625,0.78125z", "translate(706.3177 87) scale(1 1)", 1], ["M3.80859375,0L3.80859375,-85.9375 26.513671875,-85.9375C31.26627540588379,-85.9375 35.0341796875,-84.87955474853516 37.8173828125,-82.763671875 40.6005859375,-80.64778137207031 42.594398498535156,-77.63671875 43.798828125,-73.73046875 45.00325393676758,-69.82421875 45.60546875,-65.16926574707031 45.60546875,-59.765625 45.60546875,-54.557289123535156 45.10091018676758,-50.0244140625 44.091796875,-46.1669921875 43.082679748535156,-42.3095703125 41.2841796875,-39.322914123535156 38.6962890625,-37.20703125 36.1083984375,-35.09114456176758 32.438148498535156,-34.033203125 27.685546875,-34.033203125L20.703125,-34.033203125 20.703125,0z M20.703125,-49.462890625L21.6796875,-49.462890625C24.86979103088379,-49.462890625 26.82291603088379,-50.358070373535156 27.5390625,-52.1484375 28.255207061767578,-53.93880081176758 28.61328125,-56.57551956176758 28.61328125,-60.05859375 28.61328125,-63.31380081176758 28.26334571838379,-65.82844543457031 27.5634765625,-67.6025390625 26.863605499267578,-69.37662506103516 25.211585998535156,-70.263671875 22.607421875,-70.263671875L20.703125,-70.263671875z", "translate(753.0892 87) scale(1 1)", 1]] };

  // src/index.tsx
  var cx = (...a) => a.filter(Boolean).join(" ");
  var SHEETS = { butter: "paper paper-butter", coral: "paper paper-coral", lilac: "paper paper-lilac", mint: "paper paper-mint", cream: "paper paper-cream", page: "paper-page" };
  function Sheet({ colour = "butter", as: As = "section", bare, className, children, ...rest }) {
    return /* @__PURE__ */ react_default.createElement(As, { className: cx(SHEETS[colour] ?? SHEETS.butter, !bare && "nb-sheet", className), ...rest }, children);
  }
  var PLACES = {
    opening: [BILL.opening, BILL.openingPhone],
    story: [BILL.story, BILL.storyPhone],
    "story-wide": [BILL.storyWide, BILL.storyPhone],
    section: [BILL.section, BILL.sectionPhone],
    question: [BILL.question, BILL.questionPhone],
    closing: [BILL.closing, BILL.closingPhone]
  };
  function Bill2({ text, place = "section", as: As = "h2", className, ...rest }) {
    const [desk, phone] = PLACES[place] ?? PLACES.section;
    const words = String(text ?? "");
    return /* @__PURE__ */ react_default.createElement(As, { className: cx("nb-bill", className), ...rest }, /* @__PURE__ */ react_default.createElement(Bill, { text: words, set: phone, className: "bill-phone" }), /* @__PURE__ */ react_default.createElement(Bill, { text: words, set: desk, className: "bill-desk" }));
  }
  var linesOf = (text, place = "section") => billLines(text, (PLACES[place] ?? PLACES.section)[0]).map((l) => l.text);
  function Button({ label, href, className, busy, ...rest }) {
    const c = cx("nb-btn", className);
    if (href) return /* @__PURE__ */ react_default.createElement("a", { className: c, href, ...rest }, label);
    return /* @__PURE__ */ react_default.createElement("button", { type: "button", className: c, "aria-disabled": busy || void 0, ...rest }, label);
  }
  function Link({ children, className, ...rest }) {
    return /* @__PURE__ */ react_default.createElement("a", { className: cx("nb-link", className), ...rest }, children);
  }
  var made = 0;
  function Field({ label, id, action, hint, error, className, ...rest }) {
    const [own] = react_default.useState(() => "nb-f" + ++made);
    const me = id ?? own;
    const says = [hint && me + "-hint", error && me + "-error"].filter(Boolean).join(" ");
    const box = /* @__PURE__ */ react_default.createElement("input", { id: me, className: "nb-input", "aria-invalid": error ? "true" : void 0, "aria-describedby": says || void 0, ...rest });
    return /* @__PURE__ */ react_default.createElement("div", { className }, /* @__PURE__ */ react_default.createElement("label", { className: "nb-label", htmlFor: me }, label), action ? /* @__PURE__ */ react_default.createElement("div", { className: "nb-join" }, box, /* @__PURE__ */ react_default.createElement("button", { type: "submit", className: "nb-btn" }, action)) : box, error && /* @__PURE__ */ react_default.createElement("p", { id: me + "-error", className: "nb-bad", role: "alert" }, error), hint && /* @__PURE__ */ react_default.createElement("p", { id: me + "-hint", className: "nb-hint" }, hint));
  }
  function Mark({ width = 305, title = "Make Your Mind Up", className, ...rest }) {
    return /* @__PURE__ */ react_default.createElement("svg", { className: cx("nb-mark", className), viewBox: mark_default.box, width, role: title ? "img" : void 0, "aria-label": title || void 0, "aria-hidden": title ? void 0 : true, ...rest }, mark_default.parts.map(([d, t, up], i) => /* @__PURE__ */ react_default.createElement("path", { key: i, d, transform: t, fill: up ? void 0 : "currentColor" })));
  }
  function Header({ when, links = [], home = "/", colour = "butter", width = 305 }) {
    return /* @__PURE__ */ react_default.createElement("header", { className: SHEETS[colour] }, /* @__PURE__ */ react_default.createElement("div", { className: "nb-head" }, /* @__PURE__ */ react_default.createElement("a", { className: "nb-head-home", href: home, "aria-label": "Make Your Mind Up, home" }, /* @__PURE__ */ react_default.createElement(Mark, { width, title: "" })), /* @__PURE__ */ react_default.createElement("span", { className: "nb-head-when" }, when), /* @__PURE__ */ react_default.createElement("nav", { className: "nb-links", "aria-label": "This page" }, links.map((l) => /* @__PURE__ */ react_default.createElement(Link, { key: l.label, href: l.href }, l.label)))));
  }
  function Footer({ line, action, actionHref, links = [], children }) {
    return /* @__PURE__ */ react_default.createElement("footer", { className: "paper paper-butter nb-foot" }, /* @__PURE__ */ react_default.createElement("div", { className: "nb-foot-top" }, /* @__PURE__ */ react_default.createElement("p", null, line), action && /* @__PURE__ */ react_default.createElement(Button, { label: action, href: actionHref })), /* @__PURE__ */ react_default.createElement("div", { className: "nb-foot-lines" }, /* @__PURE__ */ react_default.createElement("nav", { className: "nb-links", "aria-label": "Publication" }, links.map((l) => /* @__PURE__ */ react_default.createElement(Link, { key: l.label, href: l.href }, l.label))), children), /* @__PURE__ */ react_default.createElement(Mark, null));
  }
  function RuledRow({ rows = [], className }) {
    return /* @__PURE__ */ react_default.createElement("ul", { className: cx("nb-rows", className) }, rows.map((r, i) => /* @__PURE__ */ react_default.createElement("li", { key: i }, /* @__PURE__ */ react_default.createElement("span", null, r.label), /* @__PURE__ */ react_default.createElement("span", null, r.href ? /* @__PURE__ */ react_default.createElement("a", { className: "nb-row-t", href: r.href }, r.title) : /* @__PURE__ */ react_default.createElement("span", { className: "nb-row-t" }, r.title), r.note && /* @__PURE__ */ react_default.createElement("span", { className: "nb-row-d" }, r.note)))));
  }
  function Evidence({ src, alt, quote, mark: part, source, href, className }) {
    const at = quote && part ? String(quote).indexOf(part) : -1;
    return /* @__PURE__ */ react_default.createElement("figure", { className: cx("nb-proof", className) }, src ? /* @__PURE__ */ react_default.createElement("img", { className: "nb-proof-pic", src, alt: alt ?? "" }) : /* @__PURE__ */ react_default.createElement("blockquote", null, at < 0 ? quote : /* @__PURE__ */ react_default.createElement(react_default.Fragment, null, quote.slice(0, at), /* @__PURE__ */ react_default.createElement("mark", null, part), quote.slice(at + part.length))), /* @__PURE__ */ react_default.createElement("figcaption", null, href ? /* @__PURE__ */ react_default.createElement(Link, { href }, source) : source));
  }
  function UnitBars({ rows = [], unit, source, className }) {
    const most = Math.max(1, ...rows.map((r) => r.count)), n = Math.min(60, most);
    return /* @__PURE__ */ react_default.createElement("figure", { className: cx("nb-units", className) }, rows.map((r) => /* @__PURE__ */ react_default.createElement("div", { className: "nb-units-row", key: r.label }, /* @__PURE__ */ react_default.createElement("span", { className: "nb-units-l" }, r.label), /* @__PURE__ */ react_default.createElement("b", null, r.count), /* @__PURE__ */ react_default.createElement("span", { className: "nb-units-b", style: { "--n": n }, "aria-hidden": "true" }, Array.from({ length: r.count }, (_, i) => /* @__PURE__ */ react_default.createElement("i", { key: i }))))), /* @__PURE__ */ react_default.createElement("figcaption", null, "One block is ", unit, ".", source ? " " + source : ""));
  }
  function SignUp({ line = "Brain Food: the week's best in one free email.", label = "Subscribe", href, note = "Free. Unsubscribe at any time.", privacy }) {
    return /* @__PURE__ */ react_default.createElement("div", { className: "nb-sign" }, /* @__PURE__ */ react_default.createElement("p", { className: "nb-sign-l" }, line), /* @__PURE__ */ react_default.createElement(Button, { label, href }), /* @__PURE__ */ react_default.createElement("p", { className: "nb-sign-n" }, note, privacy && /* @__PURE__ */ react_default.createElement(react_default.Fragment, null, " ", /* @__PURE__ */ react_default.createElement(Link, { href: privacy }, "Privacy"))));
  }
  return __toCommonJS(index_exports);
})();
window.MakeyourmindupDesignSystem_c95a6b=MakeyourmindupDesignSystem_c95a6b;
