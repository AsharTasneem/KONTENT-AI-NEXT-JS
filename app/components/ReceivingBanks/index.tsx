"use client";
import React from "react";
import Image from "next/image";
import LineUpAnim from "../LineUpAnim";

interface Item {
  image?: string;
  imageLqip?: string;
  website?: string;
  websiteLabel?: string;
  title?: string;
}

interface IAdvisor {
  title?: string;
  description?: null;
  items: Item[];
}

interface ReceivingBanksProps {
  data: {
    _type: string;
    advisors: IAdvisor[];
    title: string;
  };
}

const ReceivingBanks = ({ data }: ReceivingBanksProps) => {

  return (
    <section className="advisorsSection" id={data?._type}>
      <div className="container">
        {data?.title && (
          <LineUpAnim>
            <h2 className="advisorsHeading display-2">{data.title}</h2>
          </LineUpAnim>
        )}
        <div className="advisorsGrid">
          {data?.advisors?.map((advisor, advisorIdx) => (
            <div className={`advisorsCard ${data?.advisors?.length === 1 ? "full" : ""}`} key={advisorIdx}>
              {advisor?.title && (
                <h3 className="advisorsDescription heading3">
                  {advisor.title}
                </h3>
              )}

              {advisor?.items?.map((item, idx) => (
                <div className="advisorsContent" key={idx}>
                  {item?.image && (
                    <div className="advisorsLogoWrapper">
                      <Image
                        src={item.image}
                        alt={item.title || "logo"}
                        fill
                        placeholder={item?.imageLqip ? "blur" : "empty"}
                        blurDataURL={item?.imageLqip}
                        className="advisorsLogo"
                      />
                    </div>
                  )}

                  <div className="advisorsContentText">
                    {item?.title && (
                      <p className="advisorsText body3">{item.title}</p>
                    )}
                    {item?.websiteLabel && (
                      <a
                        className="advisorsTextLink body3"
                        href={item.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.websiteLabel}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReceivingBanks;
