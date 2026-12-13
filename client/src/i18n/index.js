import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import hi from "./hi.json";
import kn from "./kn.json";

const savedLang = localStorage.getItem("civicpulse_lang") || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    kn: { translation: kn },
  },
  lng: savedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export function changeLanguage(lang) {
  localStorage.setItem("civicpulse_lang", lang);
  i18n.changeLanguage(lang);
}

export default i18n;
