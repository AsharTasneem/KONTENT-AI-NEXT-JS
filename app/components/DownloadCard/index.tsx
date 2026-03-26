"use client";
import SvgRenderer from "../SvgImage";
import arrow from "../../../public/svg/arrow.svg";

interface DownloadCardProps {
  title: string;
  file: string;
  fileName: string;
  halfWidth?: string;
  headingClass?: string;
  buttonTitle: string; // localized string ("Download" or "تحميل")
  onDownload?: (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => void;
}

export default function DownloadCard({
  title,
  file,
  fileName,
  buttonTitle,
  halfWidth = "halfWidth",
  headingClass = "heading3",
  onDownload,
}: DownloadCardProps) {
  return (
    <div className="download_Card"> 
      <div className={`${halfWidth} titleWrap`}>
        <h3 className={`${headingClass} title`}>{title}</h3>
      </div>
      <div className="btnBox">
        <a
          href={file || "#"}
          onClick={onDownload}
          download={fileName}
        >
          <span className="body3 download-text">{buttonTitle}</span>
          <SvgRenderer url={arrow.src} className="btn-svg-box download-anim" />
        </a>
      </div>
    </div>
  );
}
