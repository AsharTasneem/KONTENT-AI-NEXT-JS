"use client";
import { processData, trackPageView } from "@/app/utils/Helpers";
import LeadershipMessage from "@/components/LeadershipMessage/index";
import Banner from "@/components/Banner/index";
import CompanyOverview from "@/components/CompanyOverview/index";
import Footer from "@/components/Footer/index";
import Header from "@/components/Header/index";
import ReceivingBanks from "@/components/ReceivingBanks/index";
import GetInTouch from "@/components/GetInTouch/index";
import Subscribe from "@/components/Subscribe/index";
import TabsWithSlider from "../../TabsWithSlider";
import Faqs from "../../Faqs";
import UsefulResources from "../../UsefulResources";
import TransactionTimeline from "../../TransactionTimeline";
import InvestmentSection from "@/components/InvestmentHighlight/index";
import CgsInNumbers from "@/components/CgsInNumbers";
import PublicOffering from "@/components/PublicOffering";
import OurPartners from "@/components/OurPartners";
import GrowthStrategy from "@/components/GrowthStrategy";
import { useEffect } from "react";

export default function ComponentGeneration({
  data,
  locale,
  pageTitle,
  isDisclaimerEnabled

}: {
  data: any;
  locale: string;
  pageTitle: string;
  isDisclaimerEnabled?: boolean;
}) {

  console.log("COMPLETE API RESPONSE:", JSON.stringify(data, null, 2));

  useEffect(() => {
    trackPageView(pageTitle, window.location.href, 'Home Page', locale);
  }, [])

  console.log("data");

  useEffect(() => {
    if (!isDisclaimerEnabled) {
      document.body.classList.add('disclaimer-remove')
      document.body.classList.add("cookie_active");
    }
  }, [isDisclaimerEnabled])

  const section = (name: string, data: any) => {
    switch (name) {
      case "header":
        return <Header data={data} locale={locale || 'en'} key={data?._type} />
      case "bannerSection":
        return <Banner data={data} key={data?._type} />;
      case "banner":
        return <Banner data={data} key={data?._type} />;
      case "companyOverviewSection":
        return <CompanyOverview data={data} key={data?._type} />;
      case "companyoverview":
        return <CompanyOverview data={data} key={data?._type} />;
      case "leadershipmessage":
      case "leadershipMessageSection":
        return <LeadershipMessage data={data} key={data?._type} />;
      case "publicoffering":
      case "aboutTheIpo":
        return <CgsInNumbers data={data} key={data?._type} />;
      case "timelineSection":
        return <TransactionTimeline data={data} key={data?._type} />;
      case "subscribeSection":
        return <Subscribe data={data} key={data?._type} />;
      case "receivingBanks":
        return <ReceivingBanks data={data} key={data?._type} />;
      case "financialAdvisors":
        return <GetInTouch data={data} key={data?._type} />;
      case "investmentSection":
        return <InvestmentSection data={data} key={data?._type} />;
      case "faqSection":
        return <Faqs data={data} key={data?._type} />;
      case "resourceSection":
        return <UsefulResources data={data} key={data?._type} />;
      case "companyInNumbes":
        return <CgsInNumbers data={data} key={data?._type} />;
      case "growthStrategiesSection":
        return <GrowthStrategy data={data} key={data?._type} />;
      case "partnersSection":
        return <OurPartners data={data} key={data?._type} />;
      case "teamSection":
        return <TabsWithSlider data={data} key={data?._type} />;
      case "footer":
        return <Footer data={data} key={data?._type} />;
      default:
      // return <></>;
    }
  };

  return (
    <>

      {
        data?.sections && data?.sections?.length > 0
          ? data &&
          data?.sections &&
          data?.sections?.length > 0 &&
          data?.sections?.map(
            (item: any) =>
              item?._type &&
              section(processData(item)?._type, processData(item)?.data)
          )
          : data &&
          data &&
          data?.length > 0 &&
          data?.map(
            (item: any) =>
              item?._type &&
              section(processData(item)?._type, processData(item)?.data)
          )
      }
    </>
  );
}
