import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { MainAttractions } from "@/components/MainAttractions";
import { PopularGames } from "@/components/PopularGames";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <MainAttractions />
      <PopularGames />
      <Footer />
    </div>
  );
}