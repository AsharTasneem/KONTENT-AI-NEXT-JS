import {
  PortableText,
  PortableTextBlock,
  PortableTextReactComponents,
} from "@/app/lib/portableText";
import SvgImage from "../SvgImage";
import SvgRenderer from "../SvgImage";
import footerlogo from "../../../public/svg/fgs-logo.svg";
import footerBottomLogo from "../../../public/svg/antarcticaLogo.svg";
import FadeAnim from "../FadeAnim";
import Lines from "../Lines/lines";
import Image from "next/image";
import { trackSocialClick } from "@/app/utils/Helpers";

interface TeamMember {
  logo: string;
  email: string;
  website: string;
  websiteLabel: string;
  emailLabel: string;
}

interface SocialLinks {
  name?: string;
  url?: string;
  icon?: string;
  isAnchorBlank: string;
}

interface FooterProps {
  data: {
    teamMembers: TeamMember[];
    socialLinks: SocialLinks[];
    copyRightText: PortableTextBlock[];
    poweredByText: string;
  };
}

export const components: Partial<PortableTextReactComponents> = {
  marks: {
    em: ({ children }: { children: React.ReactNode }) => (
      <em className="italic">{children}</em>
    ),
    strong: ({ children }: { children: React.ReactNode }) => (
      <strong className="font-bold">{children}</strong>
    ),
    underline: ({ children }: { children: React.ReactNode }) => (
      <u>{children}</u>
    ),
    link: ({
      value,
      children,
    }: {
      value?: { href?: string };
      children: React.ReactNode;
    }) => {
      const target = (value?.href || "").startsWith("http")
        ? "_blank"
        : "_self";
      return (
        <a href={value?.href} target={target}>
          {children}
        </a>
      );
    },
  },
  // Adding styling for ul and li elements
  list: {
    bullet: ({ children }: any) => (
      <ul className="list-decimal-ul">{children}</ul>
    ),
    number: ({ children }: any) => (
      <ol className="list-decimal pl-6">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }: any) => (
      <li className="list-disc mb-2">{children}</li>
    ),
    number: ({ children }: any) => (
      <li className=" list-disc mb-2">{children}</li>
    ),
  },
  hardBreak: () => <br className="my-2" />,
};
const Footer = ({ data }: any) => {
      
  return (
    <footer className="footer" id={data?._type}>
      <div className=" container">
        <FadeAnim variant="fadeUp" startPosition="top 90%">
          <div className="footer_inner">
            <div className="heading-sec">
              <div className="heading1 title">
                {typeof data?.title === "string" ? (
                  <div dangerouslySetInnerHTML={{ __html: data?.title }} />
                ) : (
                  <PortableText value={data?.title} components={components} />
                )}
              </div>
              <div className="heading4 description">
                {typeof data?.description === "string" ? (
                  <div dangerouslySetInnerHTML={{ __html: data?.description }} />
                ) : (
                  <PortableText value={data?.description} components={components} />
                )}
              </div>
            </div>
            {/* <div className="bottom-links">
              {data &&
                data?.items &&
                data?.items?.length > 0 &&
                data?.items?.map((item: any, index: number) => {
                  return (
                    <div className="footerBottom" key={index}>
                      <div className="footer_logo">
                        <div>
                          <SvgRenderer
                            url={item?.image}
                            className="btn-svg-box"
                          />
                        </div>
                      </div>
                      <div className="contact-details">
                        <>
                          <p className="body3">
                            <a href={item?.email}>{item?.emailLabel}</a>
                          </p>
                          <p className="body3">
                            <a target="_blank" href={`${item?.website}`}>{item?.websiteLabel}</a>
                          </p>
                        </>
                      </div>
                    </div>
                  );
                })}

              {data?.socialLinks && data?.socialLinks?.length > 0 && (
                <div className="social-sec">
                  <ul className="social-links">
                    {data?.socialLinks?.map(
                      (
                        item: {
                          url: string;
                          isAnchorBlank: boolean;
                          icon: string;
                          name: string;
                        },
                        index: number
                      ) => (
                        <li key={index} className="links">
                          <a
                            href={item.url}
                            target={item.isAnchorBlank ? "_blank" : "_self"}
                            className="social-icon"
                            onClick={() => trackSocialClick(item.name)}
                          >
                            <SvgImage url={item.icon} className="icon" />
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </div> */}
          </div>
          <div className="footer_bottomWrap">
            {data && data?.logo && (
              <div className="bottom_logo">
                <a href="#">
                  <SvgRenderer url={data.logo} className="btn-svg-box" />
                </a>
              </div>
            )}
            {data?.copyRightText && (
              <div className="bottomText">
                <span className="body4 copyright_text">
                  {typeof data?.copyRightText === "string" ? (
                    <span
                      dangerouslySetInnerHTML={{ __html: data?.copyRightText }}
                    />
                  ) : (
                    <PortableText
                      value={data?.copyRightText}
                      components={components}
                    />
                  )}
                </span>
              </div>
            )}
          </div>
        </FadeAnim>
      </div>
    </footer>
  );
};

export default Footer;
