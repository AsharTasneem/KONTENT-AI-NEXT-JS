"use client";
import React, { useState } from "react";
import Accordian from "../Accordion";
import { PortableText, PortableTextBlock } from "@/app/lib/portableText";
import FadeAnim from "../FadeAnim";
import { trackFileDownload } from "@/app/utils/Helpers";
import { useParams } from "next/navigation";
import DownloadCard from "@/components/DownloadCard";
import SvgRenderer from "../SvgImage";
import arrow from "../../../public/svg/arrow.svg";
import LineUpAnim from "../LineUpAnim";
import Lines from "../Lines/lines";

interface IFAQ {
  description: PortableTextBlock[];
  title: string;
  _key: string;
}

interface ICta {
  file: string;
  title: string;
  fileName: string;
  downloadButtonTitle: {
    ar: string;
    en: string;
  };
}

interface IFaqData {
  _type: string;
  title: string;
  faqs: IFAQ[];
  cta: ICta;
}

export default function Faqs({ data }: { data: IFaqData }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const params = useParams();
  const locale = (params.locale as string) || "en";

  const buttonTitle =
    locale === "ar"
      ? data?.cta?.downloadButtonTitle?.ar
      : data?.cta?.downloadButtonTitle?.en;

  const handleDownload = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>
  ) => {
    e.preventDefault();
    if (!data?.cta?.file || !data?.cta?.fileName) return;

    const fileUrl = data.cta.file;
    const fileName = data.cta.fileName;
    const fileExtension = fileUrl.split(".").pop() || "";
    const fileLanguage = locale === "ar" ? "ar" : "en";

    // optional analytics
    trackFileDownload('eventTracker', fileName, fileExtension, fileUrl, fileLanguage);

    window.open(fileUrl, "_blank");
  };

  return (
    <section className="faqs-sec sec-padding" id={data?._type}>
      <div className="container">
        <div className="faqWrapper">
          {/* Left side (title + download card desktop) */}
          {data?.title && (
            <div className="faq-left-grid">
              {data.title && (
                <LineUpAnim>
                  <h2 className="display-2 sec-heading">{data.title}</h2>
                </LineUpAnim>
              )}
              <div className="card_box">
                <FadeAnim variant="fadeUp" className="anim-wh-auto ">
                  {data?.cta?.title && data?.cta?.file && buttonTitle && <DownloadCard
                    title={data?.cta?.title}
                    file={data?.cta?.file}
                    fileName={data?.cta?.fileName}
                    buttonTitle={buttonTitle}
                    onDownload={handleDownload}
                  />}
                </FadeAnim>
              </div>
            </div>
          )}

          {/* Right side (accordions + mobile card) */}
          <div className="faq-right-grid">
            <FadeAnim variant="fadeUp" className="anim-wh-auto">
              <Lines startPosition={"top bottom"} />
              {data?.faqs?.length > 0 &&
                data.faqs.map((item, index) => (
                  <Accordian
                    key={item._key || index}
                    title={item.title}
                    isOpen={openIndex === index}
                    onToggle={() => handleToggle(index)}
                    icon={true}
                    halfWidth={true}
                    index={index}
                  >
                    <span className="body2 faq-inner-content">
                      <PortableText value={item?.description || []} />
                    </span>
                  </Accordian>
                ))}
            </FadeAnim>

            {/* Mobile-only download card */}
            <div className="mobcard_box">
              <FadeAnim variant="fadeUp" className="anim-wh-auto ">
                {/* <div className="download_Card">
                  <div className="titleWrap halfWidth">
                    <h3 className="heading3 title">{data?.cta?.title}</h3>
                  </div>
                  <div className="btnBox">
                    <a
                      href={data?.cta?.file || "#"}
                      onClick={handleDownload}
                      className="body3"
                    >
                      {buttonTitle}
                      <SvgRenderer url={arrow.src} className="btn-svg-box" />
                    </a>
                  </div>
                </div> */}
                {data?.cta?.title && data?.cta?.file && buttonTitle && <DownloadCard
                  title={data?.cta?.title}
                  file={data?.cta?.file}
                  fileName={data?.cta?.fileName}
                  buttonTitle={buttonTitle}
                  onDownload={handleDownload}
                />}
              </FadeAnim>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
