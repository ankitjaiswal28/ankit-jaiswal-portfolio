import Loader from '@/components/Loader.jsx';
import Chrome from '@/components/Chrome.jsx';
import Hero from '@/components/Hero.jsx';
import About from '@/components/About.jsx';
import What from '@/components/What.jsx';
import Career from '@/components/Career.jsx';
import Industries from '@/components/Industries.jsx';
import Projects from '@/components/Projects.jsx';
import Stack from '@/components/Stack.jsx';
import Contact from '@/components/Contact.jsx';
import Footer from '@/components/Footer.jsx';
import SmoothScroll from '@/components/SmoothScroll.jsx';

export default function Home() {
  return (
    <>
      <Loader />
      <Chrome />
      <main>
        <Hero />
        <About />
        <What />
        <Career />
        <Industries />
        <Projects />
        <Stack />
        <Contact />
      </main>
      <Footer />
      <SmoothScroll />
    </>
  );
}
