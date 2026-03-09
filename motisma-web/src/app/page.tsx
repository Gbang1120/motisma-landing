import Header from "@/components/shared/Header";
import Hero from "@/components/landing/Hero";
import DeckDoctor from "@/components/landing/DeckDoctor";
import ProblemSection from "@/components/landing/ProblemSection";
import SolutionSection from "@/components/landing/SolutionSection";
import HowItWorks from "@/components/landing/HowItWorks";
import FeaturesGrid from "@/components/landing/FeaturesGrid";
import StreamingSection from "@/components/landing/StreamingSection";
import RankShowcase from "@/components/landing/RankShowcase";
import LeaderboardPreview from "@/components/landing/LeaderboardPreview";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import WaitlistForm from "@/components/landing/WaitlistForm";
import Footer from "@/components/landing/Footer";
import CookieBanner from "@/components/shared/CookieBanner";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <DeckDoctor />
        <ProblemSection />
        <SolutionSection />
        <HowItWorks />
        <FeaturesGrid />
        <StreamingSection />
        <RankShowcase />
        <LeaderboardPreview />
        <Pricing />
        <FAQ />
        <WaitlistForm />
      </main>
      <Footer />
      <CookieBanner />
    </>
  );
}
