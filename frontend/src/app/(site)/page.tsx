import Hero from "@/components/sections/Hero";
import InfoBar from "@/components/sections/InfoBar";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import Contacts from "@/components/sections/Contacts";

export default function Home() {
  return (
    <main>
      <Hero />
      <InfoBar />
      <Services />
      <About />
      <Contacts />
    </main>
  );
}
