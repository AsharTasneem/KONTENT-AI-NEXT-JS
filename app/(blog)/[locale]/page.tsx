import { Metadata } from "next";
import { notFound } from "next/navigation";

const supportedLocales = ["en", "ar"] as const;

const pageCopy = {
  ar: {
    description:
      "تمت إزالة التكامل السابق لنظام إدارة المحتوى من هذا المشروع. سيتم ربط Kontent.ai في خطوة لاحقة.",
    title: "جارٍ نقل نظام إدارة المحتوى",
  },
  en: {
    description:
      "The previous CMS integration has been removed from this project. Kontent.ai will be connected in a later step.",
    title: "CMS migration in progress",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = locale === "ar" ? "ar" : "en";
  const copy = pageCopy[resolvedLocale];

  return {
    title: copy.title,
    description: copy.description,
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

  const resolvedLocale = locale === "ar" ? "ar" : "en";
  const copy = pageCopy[resolvedLocale];
  return (
    <section className="flex min-h-screen items-center justify-center px-6 py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9f8f72]">
          {resolvedLocale === "ar" ? "تحديث المنصة" : "Platform update"}
        </p>
        <h1 className="mb-6 text-4xl font-medium text-[#1d1d1b] md:text-6xl">
          {copy.title}
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-8 text-[#4d4d4d] md:text-lg">
          {copy.description}
        </p>
      </div>
    </section>
  );
}
