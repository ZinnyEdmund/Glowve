import Hero from "../components/Hero";
import TrustBadges from "../components/Bagdes";
import Feature from "../components/Feature";
import NewArrivals from "../components/NewArrivals";
import PromoBanner from "../components/Banner";
import Newsletter from "../components/Newsletter";

export default function Home() {
  return (
    <div>
      <div className="px-3">
        <Hero />
      </div>
      <TrustBadges />
      <Feature />
      <NewArrivals />
      <PromoBanner />
      <Newsletter />
    </div>
  );
}