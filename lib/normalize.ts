import type { Fuel, Gear } from "./cars";

const petrol = /benzin|essence|petrol|gasoline|benzina|gasolina|benzyna|benz[ií]n|bensin|bencin|汽油|가솔린|휘발유|бензин|βενζίνη/i;
const diesel = /di[eé]sel|d[iyí]zel|motorin|naft[eëa]|нафта|nap[eę]dowy|柴油|gasóleo|gasoil|디젤|경유|дизел|πετρέλαιο/i;
const electric = /elektr|électr|electr|elettric|电动|纯电|eléctr|elétr|전기|електр|ηλεκτρ/i;
const hybrid = /hybrid|ibrid|híbrid|hibri[dt]|hybryd|гібрид|混合|混动|하이브리드|хибрид|υβριδ/i;
const automatic = /[ao]utom[aá]t|otomat|avtomat|自动|자동|오토|автомат|αυτόματο/i;
const manual = /manu[aáeë]|r[uo][cč]n|mechan|рачн|рачен|ручн|механ|mekanik|k[eé]zi|düz|手动|schalt|handgeschakeld|수동|ръчн|χειροκίνητο/i;

/** Turns the wording of a listing into the two fixed vocabularies used in `f` and `g`. */
export function normalize(raw: string): { f?: Fuel; g?: Gear } {
  const out: { f?: Fuel; g?: Gear } = {};
  const burns = petrol.test(raw) || diesel.test(raw);
  if (hybrid.test(raw) || (burns && electric.test(raw))) out.f = "hybrid";
  else if (electric.test(raw)) out.f = "electric";
  else if (diesel.test(raw)) out.f = "diesel";
  else if (petrol.test(raw)) out.f = "petrol";
  if (automatic.test(raw)) out.g = "automatic";
  else if (manual.test(raw)) out.g = "manual";
  return out;
}

export const normalizeExamples = [
  { cc: "de", raw: "Benzin/Elektro" },
  { cc: "kr", raw: "디젤" },
  { cc: "xk", raw: "Naftë / Automatik" },
  { cc: "fr", raw: "Essence, boîte manuelle" },
  { cc: "it", raw: "Elettrica, cambio automatico" },
];
