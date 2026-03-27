import Image from "next/image";
// import "./LeadershipCard.scss";
import qoute from "../../../public/svg/qoute.svg";
import SvgRenderer from "../SvgImage";
import FadeAnim from "../FadeAnim";
import CountAnim from "../CountAnim";
import { PortableText } from "@/app/lib/portableText";
import LineUpAnim from "../LineUpAnim";

const PublicOffering = ({ data }: any) => {
  console.log("PublicOffering CMS Data:", JSON.stringify(data, null, 2));
  return (
    <section className="sec-top-padding pb-offering-sec" id={data?._type}>
      <div className="container">
        <div className="secHeader">
          {data?.heading && (
            <LineUpAnim>
              <h3 className="heading3 subTitle">{data?.heading}</h3>
            </LineUpAnim>
          )}
          <div className="contentBox">
            {data?.title && (
              <div className="titleBox">
                <LineUpAnim>
                  <h2 className="display-2 title">{data?.title}</h2>
                </LineUpAnim>
              </div>
            )}
            {data?.description && (
              <div className="dsecriptionBox">
                <LineUpAnim>
                  <span className="description body2">
                    <PortableText value={data?.description} />
                  </span>
                </LineUpAnim>
              </div>
            )}
          </div>
        </div>

        <FadeAnim
          variant="fadeUp"
          // isRotate={true}
          className="anim-wh-auto-timeline"
        // animationDelay={`${index * 0.2}`} // mutliply by index
        >
          <div className="cardsWrapper">
            {data.items &&
              data.items.map((item: any, index: number) => (
                <div key={index} className="cardBox">
                  <div className="imgSec">
                    {item?.image && (
                      <Image unoptimized
                        src={item?.image ?? "/images/fallback-Bg.png"}
                        fill
                        alt="creat-destination"
                        placeholder={item?.imageLqip ? "blur" : "empty"}
                        blurDataURL={item?.imageLqip} />
                    )}
                  </div>
                  <div className="card_content">
                    {item.title && (
                      <h3 className="heading3 subTitle">{item.title}</h3>
                    )}
                 
                    <span className="numerWrap">
                      {item.preFix && (
                        <h3 className="display-3 number">{item.preFix}</h3>
                      )}                         
                      {item.value && (
                        <h3 className="display-3 number">
                          {item?.isCounterEnable ? <CountAnim value={item.value} /> : item.value} 
                        </h3>
                      )}
                      {item.postFix && (
                        <h3 className="display-3 number">{item.postFix}</h3>
                      )}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </FadeAnim>

        {data.bottomTitle && (
          <div className="note body4">
            <LineUpAnim>
              <PortableText value={data.bottomTitle} />
            </LineUpAnim>
          </div>
        )}
      </div>
    </section>
  );
};

export default PublicOffering;
