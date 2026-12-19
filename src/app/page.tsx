import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Catalogo from "@/components/Catalogo";
import ComoContratar from "@/components/ComoContratar";
import Cotizar from "@/components/Cotizar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Catalogo />
      <ComoContratar />
      <Cotizar />
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
