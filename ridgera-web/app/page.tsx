import { Navbar } from "@/components/navigation/Navbar";
import { MinimalHero } from "@/components/hero/MinimalHero";
import { Pillars } from "@/components/pillars/Pillars";
import { StealthStudio } from "@/components/studio/StealthStudio";
import { HowItWorks } from "@/components/pipeline/HowItWorks";
import { ThreatMatrix } from "@/components/threats/ThreatMatrix";
import { DeveloperTerminal } from "@/components/terminal/DeveloperTerminal";
import { Footer } from "@/components/navigation/Footer";

export default function HomePage() {
  return (
    <main style={{ minHeight: "100vh", background: "#090A0F", color: "#F1F5F9" }}>
      <Navbar />
      <MinimalHero />
      <Pillars />
      <StealthStudio />
      <HowItWorks />
      <ThreatMatrix />
      <DeveloperTerminal />
      <Footer />
    </main>
  );
}
