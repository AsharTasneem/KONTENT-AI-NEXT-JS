"use client";
import { usePathname } from "next/navigation";

interface LanguageItem {
  code: string;
  title: string;
}

const Language = ({ data }: { data: LanguageItem[] }) => {
  const router = usePathname();
  const currentLocale = router.startsWith("/ar") ? "ar" : "en";
  const alternateLocale = currentLocale === "en" ? "ar" : "en";

  const langArr = data?.filter((val) => `/${val.code}` !== router);
  
  // Find the target language to switch to
  let targetLang = langArr?.[0]?.code;
  let targetTitle = langArr?.[0]?.title;

  // If no alternate language exists in data, but we only have the current one, 
  // maybe the CMS only sends one. We should still provide a switch to the other locale.
  if (!targetLang && data?.length === 1) {
    targetLang = alternateLocale;
    targetTitle = data[0].title; 
  }

  return (
    <button
      onClick={() => {
        if (targetLang) {
          window.location.href = `/${targetLang}`;
        }
      }}
      className="lang"
    >
      <p className="lang-text body4">{targetTitle || ""}</p>
    </button>
  );
};

export default Language;
