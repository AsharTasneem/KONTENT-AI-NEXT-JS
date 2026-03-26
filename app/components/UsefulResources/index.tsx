"use client";
import React from "react";
import FadeAnim from "../FadeAnim";
import { trackFileDownload } from "@/app/utils/Helpers";
import { useParams } from "next/navigation";
import DownloadCard from "@/components/DownloadCard";
import LineUpAnim from "../LineUpAnim";

interface ICta {
  file: string;
  title: string;
  fileName: string;
}
interface IItem {
  title: string;
  cta: ICta;
}
interface IResourceData {
  _type: string;
  title: string;
  items: IItem[];
}

export default function UsefulResources({ data }: { data: IResourceData }) {
  const params = useParams();
  const locale: string = params.locale == "ar" ? "ar" : "en";

  const handleDownload = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    item: IItem
  ) => {
    e.preventDefault();

    const { file: fileUrl, fileName: originalFilename } = item?.cta || {};
    const fileExtension = fileUrl?.split(".").pop();
    const fileLanguage = locale === "ar" ? "ar" : "en";

    if (fileUrl && originalFilename && fileExtension) {
      // optional analytics
      trackFileDownload('eventTracker', originalFilename, fileExtension, fileUrl, fileLanguage);
      window.open(fileUrl, "_blank");
    }
  };

  return (
    <section
      className="useful-resources-sec sec-block-padding"
      id={data?._type}
    >
      <div className="container">
        <div className="fs-wrapper">
          <div className="fsw-left-grid">
            <LineUpAnim>
              <h2 className="display-2 title">{data?.title}</h2>
            </LineUpAnim>
          </div>
        </div>
        <div className="ur-content-wrapper-width">
          <FadeAnim variant="fadeUp" className="anim-wh-auto">
            <div className="ur-content-wrapper">
              {data?.items?.length > 0 &&
                data.items.map(
                  (item, index) =>
                    item?.cta?.title &&
                    item?.cta?.file && (
                      <span key={index} className="downloadCardWrapper">
                        <DownloadCard
                          title={item?.title}
                          file={item.cta.file}
                          fileName={item.cta.fileName}
                          buttonTitle={locale === "ar" ? "تحميل" : "Download"}
                          onDownload={(e) => handleDownload(e, item)}
                          headingClass="heading4"
                          halfWidth="fullWidth"
                        />
                      </span>
                    )
                )}
            </div>
          </FadeAnim>
        </div>
      </div>
    </section>
  );
}
