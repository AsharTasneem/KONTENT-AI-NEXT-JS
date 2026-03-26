import "@/app/styles/index.scss";
import localFont from "next/font/local";
import LenisProvider from "@/components/LenisProvider";

const Poppins = localFont({
  src: [
    // {
    //   path: "../../../public/fonts/Poppins-Bold.woff2",
    //   weight: "900",
    //   style: "normal",
    // },
    {
      path: "../../../public/fonts/Poppins-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Poppins-Italic.woff2",
      weight: "300",
      style: "italic",
    },
    {
      path: "../../../public/fonts/Poppins-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Poppins-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    // {
    //   path: "../../../public/fonts/Poppins-SemiBold.woff2",
    //   weight: "600",
    //   style: "normal",
    // },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const DinNextArabic = localFont({
  src: [
    // {
    //   path: "../../../public/fonts/ARBFONTS-DINNEXTLTARABIC-BOLD-4.woff2",
    //   weight: "900",
    //   style: "normal",
    // },
    {
      path: "../../../public/fonts/DIN-NEXT-LT-ARABIC-LIGHT.woff2",
      weight: "300",
      style: "normal",
    },
    // {
    //   path: "../../../public/fonts/ARBFONTS-DINNEXTLTARABIC-BLACK-4.woff2",
    //   weight: "300",
    //   style: "italic",
    // },
    {
      path: "../../../public/fonts/ARBFONTS-DINNEXTLTARABIC-MEDIUM-4.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../public/fonts/DIN-NEXT-LT-ARABIC-REGULAR.woff2",
      weight: "400",
      style: "normal",
    },
    // {
    //   path: "../../../public/fonts/ARBFONTS-DINNEXTLTARABIC-ULTRALIGHT-4.woff2",
    //   weight: "600",
    //   style: "normal",
    // },
  ],
  variable: "--font-dinnextarabic",
  display: "swap",
});

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const currentLang = locale === "ar" ? "ar" : "en";
  return (
    <html
      translate="no"
      dir={locale === "ar" ? "rtl" : "ltr"}
      lang={currentLang}
      className={`${Poppins.variable} ${DinNextArabic.variable}`}
    >
      <head>
        <meta name="googlebot" content="notranslate" />
        <meta name="google" content="notranslate" />
      </head>

      <body>
        <LenisProvider>
          <main>{children}</main>
        </LenisProvider>
      </body>
    </html>
  );
}
