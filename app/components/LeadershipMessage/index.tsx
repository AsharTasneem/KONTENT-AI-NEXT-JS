// LeadershipMessage
import Image from "next/image";
// import "./LeadershipCard.scss";
import qoute from "../../../public/svg/qoute.svg";
import SvgRenderer from "../SvgImage";
import { PortableText } from "@/app/lib/portableText";
import FadeAnim from "../FadeAnim";
import LineUpAnim from "../LineUpAnim";

interface LeadershipCardProps {
  data: {
    _type: string;
    image: string;
    imageLqip: string;
    imageMobile: string;
    name: string;
    title: string;
    designation: string;
    highlight: any;
    message: any;
  };
}

const LeadershipMessage = ({ data }: LeadershipCardProps) => {

  return (
    <section className="leadership-card" id={data?._type} >
      <div className="container">
        {/* Left Side: Image + Info */}
        <div className="cardWrap">
          <div className="leadership-card-left">
            {(data?.image || data?.imageMobile) &&
              <FadeAnim variant="fadeUp" className="anim-wh-fit">
                <div className="leadership-card-image-wrapper">
                  <Image
                    src={typeof window !== "undefined" && window?.innerWidth > 600 ? data?.image : data?.imageMobile}
                    alt={data?.name}
                    fill
                    className="leadership-card-image"
                    priority
                    placeholder={data?.imageLqip ? "blur" : "empty"}
                    blurDataURL={data?.imageLqip}
                  />
                </div>
              </FadeAnim>
            }
            <div className="MobqouteWrapOuter">
              <FadeAnim variant="fadeUp" className="anim-wh-auto">
                <div className="MobqouteWrap">
                  <SvgRenderer url={qoute.src} className="btn-svg-box" />
                  <SvgRenderer url={qoute.src} className="btn-svg-box" />
                </div>
              </FadeAnim>
            </div>

            <div className="leadership-card-info">
              <FadeAnim variant="fadeIn" className="anim-wh-fit">
                {data?.name && (
                  <h4 className="heading4 leadership-card-name">{data?.name}</h4>
                )}
                {data?.designation && (
                  <p className="body3 leadership-card-designation">
                    {data?.designation}
                  </p>
                )}
              </FadeAnim>
            </div>

          </div>

          {/* Right Side: Message */}
          <div className="leadership-card-right">
            <div className="qouteWrapOuter">
              <FadeAnim variant="fadeUp" className="anim-wh-fit">
                <div className="qouteWrap">
                  <SvgRenderer url={qoute.src} className="btn-svg-box" />
                  <SvgRenderer url={qoute.src} className="btn-svg-box" />
                </div>
              </FadeAnim>
            </div>
            <div className="innerContentWrap">
              {data?.title && (
                <LineUpAnim >
                  <h3 className="heading3 leadership-card-title">
                    {data?.title}
                  </h3>
                </LineUpAnim>
              )}
              {data?.highlight && (
                <LineUpAnim >
                  <h1 className="heading1 leadership-card-highlight">
                    {data?.highlight}
                  </h1>
                </LineUpAnim>
              )}
              <LineUpAnim >
                <span className="body1 leadership-card-message">
                  {typeof data?.message === 'string' ? <span dangerouslySetInnerHTML={{ __html: data?.message.replace(/<\/?p>/g, '').replace(/<br\s*\/?>/gi, ' ') }} /> : <PortableText value={data?.message} />}
                </span>
              </LineUpAnim>
            </div>
            <div className="Mobleadership-card-info">
              {data?.name && (
                <LineUpAnim >
                  <h4 className="heading4 leadership-card-name">{data?.name}</h4>
                </LineUpAnim>
              )}
              {data?.designation && (
                <LineUpAnim >
                  <p className="body3 leadership-card-designation">
                    {data?.designation}
                  </p>
                </LineUpAnim>
              )}
            </div>
          </div>
        </div>
      </div>
    </section >
  );
};

export default LeadershipMessage;
