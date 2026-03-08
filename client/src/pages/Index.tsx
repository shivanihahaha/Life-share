
import Layout from "@/components/Layout";
import Hero from "@/components/home/Hero";
import DonationSteps from "@/components/home/DonationSteps";
import BloodTypeInfo from "@/components/home/BloodTypeInfo";
import StatisticsSection from "@/components/home/StatisticsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import CTA from "@/components/home/CTA";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <DonationSteps />
      <StatisticsSection />
      <BloodTypeInfo />
      <TestimonialsSection />
      <CTA />
    </Layout>
  );
};

export default Index;
