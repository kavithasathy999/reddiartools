import ExploreProducts from "../components/ExploreProducts";
import HomeAbout from "../components/HomeAbout";
import WhyChoose from "../components/WhyChoose";
import Testimonials from "../components/Testimonials";
import Process from "../components/Process";
import BlogSection from "../components/Blogsection";
import CategoryGrid from "../components/CategoryGrid";
import HeroSection from "../components/HeroSection";
import Brands from "../components/Brands";
import TopArrow from '../components/TopArrow';
import WhatsApp from '../components/Whatsapp';
import SEO from "../components/SEO";

export default function Home() {
  return (
    <>
      <SEO
        pageKey="home"
        fallback={{
          meta_title: "Reddiar Tools | Engineering Cutting Tools Supplier",
          meta_description: "Reddiar Tools supplies CNC tools, HSS tools, measuring instruments, workholding products, and precision engineering tooling solutions."
        }}
      />
      <HeroSection />
      <HomeAbout />
      <CategoryGrid />
      <ExploreProducts />
      <Brands />
      <WhyChoose />
      <Process />
      <BlogSection limit={3} />
      <Testimonials />
      <WhatsApp />
      <TopArrow />
    </>
  );
}
