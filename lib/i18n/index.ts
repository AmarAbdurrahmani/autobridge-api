import de from "./de";
import en from "./en";
import fr from "./fr";
import it from "./it";
import pt from "./pt";
import sq from "./sq";

export const dictionaries = { en, sq, de, fr, it, pt };
export type Locale = keyof typeof dictionaries;
export const locales: { code: Locale; name: string }[] = [
  { code: "en", name: "English" }, { code: "sq", name: "Shqip" }, { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" }, { code: "it", name: "Italiano" }, { code: "pt", name: "Português" },
];
export const isLocale = (v: unknown): v is Locale => typeof v === "string" && v in dictionaries;
export type { Dict } from "./en";
