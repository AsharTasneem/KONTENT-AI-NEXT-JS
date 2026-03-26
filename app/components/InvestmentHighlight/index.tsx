"use client";
import React, { JSX, useState } from "react";
import { PortableText, PortableTextBlock } from "@/app/lib/portableText";
import Accordian from "../Accordion";
import investmentHighlightImage from "../../../public/images/investmentHighlightImage.png";
import Image from "next/image";
import FadeAnim from "../FadeAnim";
import LineUpAnim from "../LineUpAnim";
import Lines from "../Lines/lines";

interface IHighlights {
  title: string;
  description: PortableTextBlock[]; // matches your API
  _key?: string; // CMS payloads may include this
}

interface IInvestmentData {
  _type: "investmentSection"; // enforce exact type if always same
  title: string; // API has "title": "Investment Highlights"
  highlights: IHighlights[];
}

const InvestmentSection = ({
  data,
}: {
  data: IInvestmentData;
}): JSX.Element => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="investmentSection sec-padding" id={data?._type}>
      <div className="container">
        {data?.title && (
          <div className="titleWrap">
            <LineUpAnim>
              <h2 className="display-2 mainHeading">{data.title}</h2>
            </LineUpAnim>
          </div>
        )}
        <div className="investmentWrapper">
          <div id="accordion" className="investmentAccordion">
            {data?.highlights && data?.highlights?.length > 0 ? (
              <>
                <FadeAnim variant="fadeUp" className="anim-wh-auto">
                  <Lines startPosition={"top bottom"} />
                  {data &&
                    data?.highlights &&
                    data?.highlights?.length > 0 &&
                    data?.highlights?.map(
                      (item: IHighlights, index: number) => (
                        <Accordian
                          key={index}
                          title={item.title}
                          isOpen={openIndex === index}
                          onToggle={() => handleToggle(index)}
                          icon={true}
                          index={index}
                        >
                          <span className="body2 highlight-inner-content">
                            <PortableText value={item?.description || []} />
                          </span>
                        </Accordian>
                      )
                    )}
                </FadeAnim>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InvestmentSection;
