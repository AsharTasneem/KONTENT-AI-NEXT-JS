'use client'
import { useState, useEffect } from "react";
import { setCookie } from 'cookies-next';
import { PortableText } from "@/app/lib/portableText";
import { components } from "../Footer";
import ButtonWithText from "@/components/ButtonWithText";



const CookieConsent = ({ data }: any) => {
    const [isVisible, setIsVisible] = useState<boolean>(true);

    useEffect(() => {
        const hasConsented = localStorage.getItem("cookieConsent");
        if (!hasConsented) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = (): void => {
        setCookie('accept_cookie', 'true');
        setIsVisible(false);
    };

    const handleDecline = (): void => {
        localStorage.setItem("cookieConsent", "false");
        setIsVisible(false);
    };

    return (
        isVisible && (
            <div
                className={`cookieConsent ${isVisible ? 'cookieConsentSlideUp' : ""}`}
            >
                <div className="cookieConsent-Wrapper">
                    <div className="textWrap">
                        <div className={'body3'}>
                            <PortableText value={data?.cookieBanner?.description || []} components={components} />
                        </div>
                    </div>
                    <div className={'buttonContainer '}>
                        {data?.cookieBanner?.allowButtonText &&
                            <ButtonWithText title={data?.cookieBanner?.allowButtonText || ''}
                                className="filled body4"
                                iconPosition="before"
                                // icon={<SvgRenderer url={ArrowRight.src} />}
                                onClick={handleAccept} />
                        }
                        {data?.cookieBanner?.DeclineButtonText &&
                            <ButtonWithText title={data?.cookieBanner?.DeclineButtonText || ''}
                                className="bordered body4"
                                iconPosition="before"
                                onClick={handleDecline} />
                        }
                    </div>
                </div>
            </div>
        )
    );
};

export default CookieConsent;
