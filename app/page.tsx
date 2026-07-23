import HeroSection from "@/components/home/hero/HeroSection";
import AboutUs from "@/components/home/AboutUs";
import Reviews from "@/components/home/reviews/Reviews";
import Menu from "@/components/home/menu/Menu";
import Contact from "@/components/home/Contact";

export default function Home() {
  return (
    <main className="w-full bg-elladito-main min-h-screen flex flex-col">
      <HeroSection />
      <AboutUs />
      <Reviews />
      <Menu />
      <Contact />
    </main>
  );
}
