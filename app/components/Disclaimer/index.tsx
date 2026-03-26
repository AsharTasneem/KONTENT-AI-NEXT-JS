"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "simplebar-react/dist/simplebar.min.css";
import ReactModal from "react-modal";
import SimpleBar from "simplebar-react";
import Select from "react-select";
import { PortableText } from "@/app/lib/portableText";
import { usePathname, useRouter } from "next/navigation";
import ButtonWithText from "../ButtonWithText";
import SvgRenderer from "../SvgImage";
import close from "../../../public/svg/close.svg";
import { useLenis } from "../LenisProvider";
import Link from "next/link";

interface Option {
  value: string;
  label: string;
}

// const customStyles = {
//   control: (provided: any, state: any) => ({
//     ...provided,
//     backgroundColor: "#1B7683",
//     borderRadius: "none",
//     padding: "17px 20px",
//     cursor: "pointer",
//     boxShadow: "none",
//     border: state.menuIsOpen ? "1px solid #1993A1" : "1px solid #1993A1",
//     borderBottom: state.menuIsOpen ? "1px solid #1B7683" : "1px solid #1993A1",
//     "&:hover": {
//       borderColor: "#1993A1",
//       borderBottom: state.menuIsOpen
//         ? "1px solid #1B7683"
//         : "1px solid #1993A1",
//     },
//   }),
//   option: (provided: any, state: any) => ({
//     ...provided,
//     backgroundColor: state.isSelected
//       ? "#1B7683"
//       : state.isFocused
//         ? "#1B7683"
//         : "#1B7683", // Teal background for options and lighter teal on hover
//     color: "#FFFFFF",
//     cursor: "pointer",
//     border: "none",
//     width: "auto",
//     margin: "0 16px",
//     padding: "20px 0",
//     boxShadow: "none",
//     borderBottom: "1px solid #1993A1",
//     // paddingTop: state.isFocused && state.selectProps.options[0] === state.data ? "0" : "20px", // Remove top padding for the first option
//   }),
//   menu: (provided: any) => ({
//     ...provided,
//     backgroundColor: "#1B7683", // Teal background for the dropdown menu
//     borderRadius: "none",
//     marginTop: 0,
//     boxShadow: "none",
//     border: "1px solid #1993A1",
//     borderTop: "none",
//   }),
//   singleValue: (provided: any) => ({
//     ...provided,
//     color: "#FFFFFF", // White text for the selected value
//   }),
//   placeholder: (provided: any) => ({
//     ...provided,
//     color: "#FFFFFF", // White placeholder text
//   }),
//   indicatorSeparator: () => ({ display: "none" }), // Remove separator between value and dropdown arrow
//   dropdownIndicator: (provided: any, state: any) => ({
//     ...provided,
//     color: "#C6A371", // White dropdown arrow
//     transform: state.selectProps.menuIsOpen ? "rotate(180deg)" : "rotate(0deg)",
//     "&:hover": {
//       color: "#C6A371",
//     },
//   }),
//   menuList: (provided: any) => ({
//     ...provided,
//     padding: 0, // Remove padding from the dropdown menu
//     "::-webkit-scrollbar": { display: "none" },
//     "& > div:first-child": { paddingTop: 0 }, // Remove padding-top from the first child
//   }),
// };

const DisclaimerModel = ({ data, locale }: any) => {
  const lenis = useLenis();
  const [modalIsOpen, setModalIsOpen] = useState(true);
  const [nextModalIsOpen, setNextModalIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [isNotAllowed, setIsNotAllowed] = useState(false);
  const [isScrolledToBottom, setIsScrolledToBottom] = useState(false);
  const router = usePathname();
  const content2Ref = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [needsScroll2, setNeedsScroll2] = useState(true);
  const [needsScroll, setNeedsScroll] = useState(false);

  const checkScroll = () => {
    if (contentRef.current) {
      const { scrollHeight, clientHeight } = contentRef.current;

      setNeedsScroll(scrollHeight > clientHeight);
    }
    if (content2Ref.current) {
      const { scrollHeight, clientHeight } = content2Ref.current;

      setNeedsScroll2(scrollHeight > clientHeight);
    }
  };

  useLayoutEffect(() => {
    checkScroll(); // check initially

    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [data, nextModalIsOpen]);

  useEffect(() => {
    if (lenis) {
      lenis?.stop();
    }
  }, [lenis]);

  useEffect(() => {
    document.documentElement.classList.add("overflow-hidden");
    // lenis?.stop();
    const isAlreadyOpenModal = localStorage.getItem("isOpenDisclaimerModal");

    if (isAlreadyOpenModal === "true") {
      // setModalIsOpen(!JSON.parse(isAlreadyOpenModal));
      setTimeout(() => {
        document.body.classList.add("cookie_active");
      }, 1000);
      document.documentElement.classList.remove("overflow-hidden");
      lenis?.start();
    }
  }, []);

  const openNextModal = () => {
    setNextModalIsOpen(true);
  };

  const closeNextModal = () => {
    setNextModalIsOpen(false);
    document.body.classList.add("cookie_active");
    document.documentElement.classList.remove("overflow-hidden");
    localStorage.setItem("isOpenDisclaimerModal", JSON.stringify(false));
    document.body.classList.add("disclaimer-remove");
    lenis?.start();
  };

  const isNotAllowedCountry = (countryCode: string) => {
    return data?.restrictedCountries?.some(
      (country: any) => country.value === countryCode
    );
  };

  const handleSelectChange = () => {
    if (selectedOption) {
      const notAllowed = isNotAllowedCountry(selectedOption.value);
      setIsNotAllowed(notAllowed);
      setModalIsOpen(false);
      openNextModal();
    }
  };

  const handelDisAgree = () => {
    // Redirect to the external link
    // window.location.href = data?.disclaimerPage3?.cta.href;
    setIsNotAllowed(true);
    setModalIsOpen(false);
    openNextModal();
  };

  const handleBackToHome = () => {
    setNextModalIsOpen(false); // close modal
    setModalIsOpen(false); // just to be safe
    // router.push(`/${locale}`); // navigate to locale base URL
  };

  const handleScroll = (event: any) => {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    const threshold = 10; // tolerance
    const isBottom =
      Math.abs(scrollHeight - scrollTop - clientHeight) < threshold;
    if (isBottom) {
      setIsScrolledToBottom(isBottom);
    }
  };

  const selectedObj = data?.languages?.find((val:any) => `/${val.code}` == router);
    const langArr = data?.languages?.filter((val:any) => `/${val.code}` !== router);
    const [selectedLanguage, setSelectedLanguage] = useState(
      selectedObj || data?.languages[0]
    );
  
    const handleChange = (selectedOption: any) => {
      setSelectedLanguage(selectedOption);
      const { value } = selectedOption;
      window.location.href = `/${value}`;
    };

  return (
    <>
      <ReactModal
        ariaHideApp={false}
        isOpen={modalIsOpen}
        contentLabel="disclaimer Modal"
        className="disclaimer-modal-2 height-auto"
        overlayClassName="disclaimer-modal-overlay"
        data-lenis-prevent
      >
        <div className="modal-header">
          {data?.disclaimerPage1?.title && (
            <h1 className="heading1 modal-heading">
              {data?.disclaimerPage1?.title || ""}
            </h1>
          )}
          <span className="langSwitcher body4" 
            onClick={() => {
              const targetLang =
                langArr?.length > 1
                  ? langArr.slice(1)[0]?.code
                  : langArr?.[0]?.code;

              if (targetLang) {
                window.location.href = `/${targetLang}`;
              }
            }}>
            <span className="text">
                {langArr?.length > 1
                ? langArr.slice(1)[0]?.title
                : langArr?.[0]?.title || ""}
            </span>
            
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M16 28C14.3485 28 12.7929 27.6844 11.3333 27.0533C9.87379 26.4213 8.60267 25.5636 7.52001 24.48C6.43734 23.3964 5.57956 22.1253 4.94667 20.6667C4.31379 19.208 3.99823 17.6524 4.00001 16C4.00001 14.3431 4.31556 12.7862 4.94667 11.3293C5.57867 9.87156 6.43645 8.60178 7.52001 7.52C8.60356 6.43822 9.87467 5.58044 11.3333 4.94667C12.7929 4.31556 14.3485 4 16 4C17.6569 4 19.2138 4.31556 20.6707 4.94667C22.1285 5.57867 23.3987 6.43644 24.4813 7.52C25.564 8.60356 26.4213 9.87333 27.0533 11.3293C27.6845 12.7871 28 14.344 28 16C28 17.6516 27.6845 19.2071 27.0533 20.6667C26.4213 22.1262 25.5636 23.3973 24.48 24.48C23.3965 25.5627 22.1267 26.4204 20.6707 27.0533C19.2147 27.6862 17.6578 28.0018 16 28ZM16 26.6773C16.7822 25.672 17.4276 24.6849 17.936 23.716C18.4436 22.7471 18.8565 21.6627 19.1747 20.4627H12.8253C13.1782 21.7302 13.5996 22.8484 14.0893 23.8173C14.58 24.7862 15.2169 25.7396 16 26.6773ZM14.3027 26.4773C13.6805 25.744 13.1125 24.8373 12.5987 23.7573C12.0849 22.6782 11.7027 21.5796 11.452 20.4613H6.33867C7.10312 22.1191 8.18623 23.4791 9.58801 24.5413C10.9907 25.6027 12.5622 26.248 14.3027 26.4773ZM17.6973 26.4773C19.4378 26.248 21.0093 25.6027 22.412 24.5413C23.8138 23.4791 24.8969 22.1191 25.6613 20.4613H20.5493C20.2116 21.5964 19.7862 22.7036 19.2733 23.7827C18.7596 24.8627 18.2342 25.7618 17.6973 26.4773ZM5.79467 19.1293H11.1747C11.0733 18.5818 11.0022 18.0484 10.9613 17.5293C10.9187 17.0111 10.8973 16.5013 10.8973 16C10.8973 15.4987 10.9182 14.9889 10.96 14.4707C11.0018 13.9524 11.0729 13.4191 11.1733 12.8707H5.79601C5.65112 13.3329 5.53779 13.8364 5.45601 14.3813C5.37423 14.9253 5.33334 15.4649 5.33334 16C5.33334 16.5351 5.37379 17.0751 5.45467 17.62C5.53556 18.1649 5.6489 18.6676 5.79467 19.128M12.508 19.128H19.492C19.5933 18.5813 19.6645 18.0569 19.7053 17.5547C19.748 17.0533 19.7693 16.5351 19.7693 16C19.7693 15.4649 19.7485 14.9467 19.7067 14.4453C19.6649 13.944 19.5938 13.4196 19.4933 12.872H12.5067C12.4062 13.4187 12.3351 13.9431 12.2933 14.4453C12.2516 14.9467 12.2307 15.4649 12.2307 16C12.2307 16.5351 12.2516 17.0533 12.2933 17.5547C12.3351 18.056 12.4076 18.5804 12.508 19.128ZM20.8267 19.128H26.2053C26.3502 18.6667 26.4636 18.164 26.5453 17.62C26.6262 17.0751 26.6667 16.5351 26.6667 16C26.6667 15.4649 26.6262 14.9249 26.5453 14.38C26.4645 13.8351 26.3511 13.3324 26.2053 12.872H20.8253C20.9267 13.4187 20.9978 13.9516 21.0387 14.4707C21.0813 14.9898 21.1027 15.4996 21.1027 16C21.1027 16.5004 21.0818 17.0102 21.04 17.5293C20.9982 18.0484 20.9271 18.5818 20.8267 19.1293M20.5493 11.5387H25.6613C24.88 9.84622 23.8098 8.48622 22.4507 7.45867C21.0916 6.43111 19.5071 5.77733 17.6973 5.49733C18.3196 6.316 18.8791 7.25244 19.376 8.30667C19.8729 9.36 20.264 10.4373 20.5493 11.5387ZM12.8253 11.5387H19.1747C18.8227 10.2871 18.3885 9.15556 17.872 8.144C17.3556 7.13244 16.7316 6.192 16 5.32267C15.2685 6.19111 14.6445 7.13156 14.128 8.144C13.6116 9.15644 13.1765 10.288 12.8253 11.5387ZM6.34001 11.5387H11.452C11.7373 10.4382 12.1285 9.36089 12.6253 8.30667C13.1222 7.25244 13.6818 6.316 14.304 5.49733C12.4782 5.77822 10.8898 6.436 9.53867 7.47067C8.18756 8.50711 7.1209 9.86267 6.33867 11.5373" fill="white"/>
            </svg>
          </span>
        </div>
        {/* <div className="close_icon">
          <SvgRenderer
            url={close.src}
            className="btn-svg-box"
          />
        </div> */}

        <div className={`modal-body ${needsScroll ? "modal-body-height" : ""}`} ref={contentRef} data-lenis-prevent>
          <SimpleBar
            className="modal-scrollbar"
            autoHide={true}
            forceVisible="y"
            scrollableNodeProps={{
              ref: contentRef,
              // Faster scroll on wheel
              onWheel: (e: React.WheelEvent<HTMLDivElement>) => {
                const speed = 3; // increase to make even faster
                e.currentTarget.scrollTop += e.deltaY * speed;
                // e.preventDefault();
              }
            }}
          >
            <div >
              <span className="body3 modal-para">
                <PortableText value={data?.disclaimerPage1?.content || []} />
              </span>
            </div>
          </SimpleBar>
        </div>

        <div className="disclaimer-modal-select-row" data-lenis-prevent>
          <Select
            placeholder={data?.disclaimerPage1?.selectCountryLabel || ""}
            isSearchable={false}
            defaultValue={selectedOption}
            onChange={(option: any) => setSelectedOption(option)}
            options={data?.allCountries || []}
            className="disclaimer-modal-select"
            classNamePrefix="disclaimer"
            // styles={customStyles}
            menuPlacement={"auto"}
            menuPosition={"fixed"}
            classNames={{
              menu: (state) =>
                state.placement === "top"
                  ? "menu-top"
                  : state.placement === "bottom"
                    ? "menu-bottom"
                    : "",
            }}
          // menuIsOpen={true}
          />
          <div
            className="disclaimer-modal-select-btn"
            onClick={handleSelectChange}
          >

            <p className="body1medium dis-para body4">{data?.disclaimerPage1?.cta?.title}</p>
            {/* <ButtonWithText
              className="disclaimer-modal-text"
              title={"Next"}
              onClick={handleSelectChange}
            /> */}
          </div>
          
        </div>
      </ReactModal>

      {/* Next Modal with dynamic content based on country selection */}
      <ReactModal
        ariaHideApp={false}
        isOpen={nextModalIsOpen}
        contentLabel="Next Modal"
        className="disclaimer-modal-2"
        overlayClassName="disclaimer-modal-overlay"
        data-lenis-prevent
      >
        <div className="modal-header">
          <h1 className="heading1 modal-heading">
            {isNotAllowed
              ? data?.disclaimerPage3?.title
              : data?.disclaimerPage2?.title}
          </h1>
            <span className="langSwitcher body4" 
            onClick={() => {
              const targetLang =
                langArr?.length > 1
                  ? langArr.slice(1)[0]?.code
                  : langArr?.[0]?.code;

              if (targetLang) {
                window.location.href = `/${targetLang}`;
              }
            }}>
            <span className="text">
                {langArr?.length > 1
                ? langArr.slice(1)[0]?.title
                : langArr?.[0]?.title || ""}
            </span>
            
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M16 28C14.3485 28 12.7929 27.6844 11.3333 27.0533C9.87379 26.4213 8.60267 25.5636 7.52001 24.48C6.43734 23.3964 5.57956 22.1253 4.94667 20.6667C4.31379 19.208 3.99823 17.6524 4.00001 16C4.00001 14.3431 4.31556 12.7862 4.94667 11.3293C5.57867 9.87156 6.43645 8.60178 7.52001 7.52C8.60356 6.43822 9.87467 5.58044 11.3333 4.94667C12.7929 4.31556 14.3485 4 16 4C17.6569 4 19.2138 4.31556 20.6707 4.94667C22.1285 5.57867 23.3987 6.43644 24.4813 7.52C25.564 8.60356 26.4213 9.87333 27.0533 11.3293C27.6845 12.7871 28 14.344 28 16C28 17.6516 27.6845 19.2071 27.0533 20.6667C26.4213 22.1262 25.5636 23.3973 24.48 24.48C23.3965 25.5627 22.1267 26.4204 20.6707 27.0533C19.2147 27.6862 17.6578 28.0018 16 28ZM16 26.6773C16.7822 25.672 17.4276 24.6849 17.936 23.716C18.4436 22.7471 18.8565 21.6627 19.1747 20.4627H12.8253C13.1782 21.7302 13.5996 22.8484 14.0893 23.8173C14.58 24.7862 15.2169 25.7396 16 26.6773ZM14.3027 26.4773C13.6805 25.744 13.1125 24.8373 12.5987 23.7573C12.0849 22.6782 11.7027 21.5796 11.452 20.4613H6.33867C7.10312 22.1191 8.18623 23.4791 9.58801 24.5413C10.9907 25.6027 12.5622 26.248 14.3027 26.4773ZM17.6973 26.4773C19.4378 26.248 21.0093 25.6027 22.412 24.5413C23.8138 23.4791 24.8969 22.1191 25.6613 20.4613H20.5493C20.2116 21.5964 19.7862 22.7036 19.2733 23.7827C18.7596 24.8627 18.2342 25.7618 17.6973 26.4773ZM5.79467 19.1293H11.1747C11.0733 18.5818 11.0022 18.0484 10.9613 17.5293C10.9187 17.0111 10.8973 16.5013 10.8973 16C10.8973 15.4987 10.9182 14.9889 10.96 14.4707C11.0018 13.9524 11.0729 13.4191 11.1733 12.8707H5.79601C5.65112 13.3329 5.53779 13.8364 5.45601 14.3813C5.37423 14.9253 5.33334 15.4649 5.33334 16C5.33334 16.5351 5.37379 17.0751 5.45467 17.62C5.53556 18.1649 5.6489 18.6676 5.79467 19.128M12.508 19.128H19.492C19.5933 18.5813 19.6645 18.0569 19.7053 17.5547C19.748 17.0533 19.7693 16.5351 19.7693 16C19.7693 15.4649 19.7485 14.9467 19.7067 14.4453C19.6649 13.944 19.5938 13.4196 19.4933 12.872H12.5067C12.4062 13.4187 12.3351 13.9431 12.2933 14.4453C12.2516 14.9467 12.2307 15.4649 12.2307 16C12.2307 16.5351 12.2516 17.0533 12.2933 17.5547C12.3351 18.056 12.4076 18.5804 12.508 19.128ZM20.8267 19.128H26.2053C26.3502 18.6667 26.4636 18.164 26.5453 17.62C26.6262 17.0751 26.6667 16.5351 26.6667 16C26.6667 15.4649 26.6262 14.9249 26.5453 14.38C26.4645 13.8351 26.3511 13.3324 26.2053 12.872H20.8253C20.9267 13.4187 20.9978 13.9516 21.0387 14.4707C21.0813 14.9898 21.1027 15.4996 21.1027 16C21.1027 16.5004 21.0818 17.0102 21.04 17.5293C20.9982 18.0484 20.9271 18.5818 20.8267 19.1293M20.5493 11.5387H25.6613C24.88 9.84622 23.8098 8.48622 22.4507 7.45867C21.0916 6.43111 19.5071 5.77733 17.6973 5.49733C18.3196 6.316 18.8791 7.25244 19.376 8.30667C19.8729 9.36 20.264 10.4373 20.5493 11.5387ZM12.8253 11.5387H19.1747C18.8227 10.2871 18.3885 9.15556 17.872 8.144C17.3556 7.13244 16.7316 6.192 16 5.32267C15.2685 6.19111 14.6445 7.13156 14.128 8.144C13.6116 9.15644 13.1765 10.288 12.8253 11.5387ZM6.34001 11.5387H11.452C11.7373 10.4382 12.1285 9.36089 12.6253 8.30667C13.1222 7.25244 13.6818 6.316 14.304 5.49733C12.4782 5.77822 10.8898 6.436 9.53867 7.47067C8.18756 8.50711 7.1209 9.86267 6.33867 11.5373" fill="white"/>
            </svg>
          </span>
        </div>
        <div className={`modal-body ${needsScroll2 ? "modal-body-height" : ""}`} ref={content2Ref} data-lenis-prevent>
          <SimpleBar
            className="modal-scrollbar"
            // forceVisible="y"
            autoHide={true}
            onScrollCapture={handleScroll}
            scrollableNodeProps={{
              ref: contentRef,
              // Faster scroll on wheel
              onWheel: (e: React.WheelEvent<HTMLDivElement>) => {
                const speed = 3; // increase to make even faster
                e.currentTarget.scrollTop += e.deltaY * speed;
                // e.preventDefault();
              }
            }}
          >
            <span className="body3 modal-para">
              {isNotAllowed
                ? <PortableText value={data?.disclaimerPage3?.content || []} /> // Restricted
                : <PortableText value={data?.disclaimerPage2?.content || []} /> // Disclaimer - Important
              }
            </span>
          </SimpleBar>
        </div>
        {!isNotAllowed && data?.disclaimerPage2?.scrollDownTitle && (
          <p className="body4 scroll-down">
            {data?.disclaimerPage2?.scrollDownTitle}
          </p>
        )}
        <div className="modal-footer">
          {isNotAllowed &&
            data?.disclaimerPage3?.cta?.href &&
            data?.disclaimerPage3?.cta?.title ? (
            <ButtonWithText
              title={data?.disclaimerPage3?.cta?.title || ""}
              href={data?.disclaimerPage3?.cta?.href}
              className="filled body4"
              iconPosition="before"
              onClick={handleBackToHome}
            />
          ) : (
            // Disclaimer - Important
            <div className="model-btn-wrapper">
              {data?.disclaimerPage2?.agreeCta?.title && (
                <ButtonWithText
                  title={data?.disclaimerPage2?.agreeCta?.title || ""}
                  className={`filled body4 ${isScrolledToBottom ? "" : "disabled-btn"}`}
                  iconPosition="before"
                  disabled={!isScrolledToBottom}
                  onClick={closeNextModal}
                />
              )}
              {data?.disclaimerPage2?.cancelCta?.title && (
                <ButtonWithText
                  title={data?.disclaimerPage2?.cancelCta?.title || ""}
                  className={`bordered body4 ${isScrolledToBottom ? "" : "disabled-btn"}`}
                  iconPosition="before"
                  disabled={!isScrolledToBottom}
                  onClick={handelDisAgree}
                />
              )}
            </div>
          )}
        </div>
      </ReactModal>
    </>
  );
};

export default DisclaimerModel;
