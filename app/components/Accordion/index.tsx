"use client";
import React, { useRef, useEffect, ReactNode, JSX } from "react";
import PlusAccordion from "../../../public/svg/plusAccordion.svg";
import minusAccordion from "../../../public/svg/minusAccordion.svg";
import SvgImage from "../SvgImage";
import Lines from "../Lines/lines";

type AccordianProps = {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  className?: string;
  onToggle: () => void;
  icon?: ReactNode;
  halfWidth?: boolean;
  index: number; // 👈 add this
};

let accordionCounter = 0;
const Accordian = ({
  children,
  isOpen,
  title,
  onToggle,
  icon,
  className,
  halfWidth = false,
    index,
}: AccordianProps): JSX.Element => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [serial] = React.useState(() => {
    accordionCounter += 1;
    return accordionCounter;
  });

  useEffect(() => {
    const height = isOpen ? `${contentRef.current?.scrollHeight}px` : "0px";
    contentRef.current?.style.setProperty("max-height", height);
  }, [isOpen]);

  return (
    <>
      <div
        className={`accordion ${isOpen ? "open" : ""} ${halfWidth ? "halfWidth" : ""} ${className ?? ""} `}
        onClick={onToggle}
      >
        <div className={`accordionTitleWrapper ${isOpen ? "open" : ""} `}>
          <div className="serialWrapper">
          <p className="body3">{String(index + 1).padStart(2, "0")}</p>
          </div>

          <div className=" accordionInner">
            <div className="accordionHeader">
              <h3 className="heading3--medium accordionTitle"> {title} </h3>
              <div className="accordionIcon">
                {icon ? (
                  // <SvgImage url={isOpen ? minusAccordion.src : PlusAccordion.src} />
                  <>
                    {isOpen ? (
                      <svg
                        width="48"
                        height="48"
                        viewBox="0 0 48 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M10 24H38" stroke="#C6A371" strokeWidth="3" />
                      </svg>
                    ) : (
                      <svg
                        width="48"
                        height="48"
                        viewBox="0 0 48 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M24 10V38" stroke="white" strokeWidth="3" />
                        <path d="M10 24H38" stroke="white" strokeWidth="3" />
                      </svg>
                    )}
                  </>
                ) : (
                  ""
                )}
              </div>
            </div>
            <div
              ref={contentRef}
              className={`accordionContent ${isOpen ? "open" : ""} portable-para-spacing`}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
      <div
        className={`accordionLine ${isOpen ? "open" : ""} ${halfWidth ? "halfwidth" : ""}`}
      >
        <Lines startPosition={"top bottom"} />
      </div>
    </>
  );
};

export default Accordian;
