import { Metadata } from "next";
import { notFound } from "next/navigation";
import ComponentGeneration from "@/app/components/templates/componentGeneration";

const supportedLocales = ["en", "ar"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Home",
    description: "Cold chain solutions",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!supportedLocales.includes(locale as (typeof supportedLocales)[number])) {
    notFound();
  }

  const projectId = process.env.KONTENT_PROJECT_ID || '12bdfa07-4079-001e-9abe-cc389ddacf35';
  const res = await fetch(`https://deliver.kontent.ai/${projectId}/items/home?language=${locale}&t=${Date.now()}`, { cache: 'no-store' });
  const rawApiData = await res.json();

  let componentsData: any[] = [];
  if (rawApiData?.item && rawApiData?.modular_content) {
    const pageItem = rawApiData.item;
    const componentIds = pageItem?.elements?.components?.modular_content || [];

    // Convert element.name to camelCase (e.g. "close Button Text" → "closeButtonText")
    const toCamelCase = (str: string) =>
      str.replace(/\s+(.)/g, (_, c) => c.toUpperCase()).replace(/^./, (c) => c.toLowerCase());

    componentsData = componentIds.map((id: string) => {
      const comp = rawApiData.modular_content[id];
      const elementsObj: any = {};

      for (const key in comp?.elements) {
        const element = comp.elements[key];
        // Use element.name as the stable semantic prop key
        const propKey = toCamelCase(element.name ?? key);
        let val = element.value !== undefined ? element.value : element;
        // Flatten Kontent asset arrays to plain URL string
        if (Array.isArray(val) && val.length > 0 && val[0]?.url) {
          val = val[0].url;
        }
        elementsObj[propKey] = val;
      }

      const type = comp?.system?.type;
      const normalizedObj = { _type: type, ...elementsObj };

      // Component-specific normalization to match what each component's JSX expects
      if (type === 'banner') {
        // Banner reads data.subtitle (lowercase 's')
        if (normalizedObj.subTitle !== undefined) {
          normalizedObj.subtitle = normalizedObj.subTitle;
        }
      }

      if (type === 'companyoverview') {
        // CompanyOverview reads data.cta.title and data.cta.video
        normalizedObj.cta = {
          title: normalizedObj.ctaTitle ?? '',
          video: normalizedObj.ctaVideo ?? '',
        };
      }

      if (type === 'publicoffering') {
        const itemsElement = comp?.elements?.items || comp?.elements?.item;
        if (itemsElement?.modular_content && Array.isArray(itemsElement.modular_content)) {
          normalizedObj.items = itemsElement.modular_content.map((itemId: string) => {
            const itemComp = rawApiData.modular_content[itemId];
            if (!itemComp) return {};
            const els = itemComp.elements;
            const getUrl = (el: any) => el?.value?.[0]?.url ?? null;
            return {
              title: els?.title?.value ?? '',
              text: els?.value?.value ?? '',
              preText: els?.prefix?.value ?? '',
              postText: els?.postfix?.value ?? '',
              image: getUrl(els?.image),
              imageLqip: getUrl(els?.imagelqip),
            };
          });
        } else {
          normalizedObj.items = [];
        }
      }

      if (type === 'header') {
        const menuIds: string[] = comp?.elements?.menu?.modular_content || [];
        const menuItems: { key: string; title: string }[] = [];
        const languages: { code: string; title: string }[] = [];

        for (const itemId of menuIds) {
          const itemComp = rawApiData.modular_content[itemId];
          if (!itemComp) continue;
          const itemType: string = itemComp.system?.type ?? '';
          // Find title by the element's name field (not its key) to handle hashed keys like title_6da9d0e
          const titleEl = Object.values(itemComp.elements || {}).find((el: any) => el.name === 'title');
          const itemTitle: string = (titleEl as any)?.value ?? '';
          if (itemType === 'languages') {
            languages.push({ code: itemComp.elements?.code?.value ?? '', title: itemTitle });
          } else {
            menuItems.push({ key: itemType, title: itemTitle });
          }
        }

        const getValByName = (name: string) => Object.values(comp?.elements || {}).find((el: any) => el.name === name);
        const logoEl = getValByName('logo');
        const menubgEl = getValByName('menuBg');

        normalizedObj.menu = menuItems;
        normalizedObj.languages = languages;
        normalizedObj.logo = (logoEl as any)?.value?.[0]?.url ?? '';
        normalizedObj.menuBg = (menubgEl as any)?.value?.[0]?.url ?? '';
        // Provide safe defaults for fields the Header component always reads
        normalizedObj.cta = normalizedObj.cta ?? { title: '', href: '', customUrlEnable: false, key: '' };
        normalizedObj.socialLinks = normalizedObj.socialLinks ?? [];
        normalizedObj.copyRightText = normalizedObj.copyRightText ?? [];
        console.log("NORMALIZED HEADER DATA:", JSON.stringify({ menu: menuItems, languages: languages }, null, 2));
      }

      if (type === 'footer') {
        const getValByName = (name: string) => Object.values(comp?.elements || {}).find((el: any) => el.name === name);
        const titleEl = getValByName('title');
        const descEl = getValByName('description');
        const logoEl = getValByName('logo');
        const copyrightEl = getValByName('copyRightText');

        normalizedObj.title = (titleEl as any)?.value ?? '';
        normalizedObj.description = (descEl as any)?.value ?? '';
        normalizedObj.logo = (logoEl as any)?.value?.[0]?.url ?? '';
        normalizedObj.copyRightText = (copyrightEl as any)?.value ?? '';
        normalizedObj.socialLinks = [];
        normalizedObj.items = [];
      }

      return normalizedObj;
    });
  }

  return (
    <ComponentGeneration
      data={componentsData}
      locale={locale}
      pageTitle="Home"
    />
  );
}
