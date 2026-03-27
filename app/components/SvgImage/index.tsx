"use client";
import Image from "next/image";
import { ReactSVG } from "react-svg"

type SvgImageProps = {
  url: string;
  className?: string;
};

const SvgImage: React.FC<SvgImageProps> = ({ url, className = '' }) => {
  return (
    <>
      {url?.endsWith(".svg") ? (
        <ReactSVG src={url} className={className} />
      ) : (
        <Image
          src={url}
          alt="image"
          fill
          className={className}
          unoptimized
          style={{ objectFit: "contain" }}
        />
      )}
    </>
  );
};

export default SvgImage;
