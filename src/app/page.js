import Loader from '@/components/Loader.jsx';
import Chrome from '@/components/Chrome.jsx';
import Hero from '@/components/Hero.jsx';
import About from '@/components/About.jsx';
import What from '@/components/What.jsx';
import Career from '@/components/Career.jsx';
import SmoothScroll from '@/components/SmoothScroll.jsx';

// Sections below the hero are added task by task (see docs/superpowers/plans).
const UPCOMING = ['industries', 'projects', 'stack', 'contact'];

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
        {UPCOMING.map((id) => <section key={id} id={id} />)}
      </main>
      <SmoothScroll />
    </>
  );
}
