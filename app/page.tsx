import { contact } from "./content";
import Glow from "./motion/Glow";
import Observer from "./motion/Observer";
import AlsoBuilt from "./sections/AlsoBuilt";
import Contact from "./sections/Contact";
import Hero from "./sections/Hero";
import Numbers from "./sections/Numbers";
import OneMoreThing from "./sections/OneMoreThing";
import OpenSource from "./sections/OpenSource";
import PulseStudio from "./sections/PulseStudio";
import Stack from "./sections/Stack";
import SyncFlow from "./sections/SyncFlow";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="nav">
        <a className="nav-name" href="#top">
          Ivaylo Nanev
        </a>
        <nav aria-label="Sections">
          <ul role="list">
            <li>
              <a href="#syncflow">Work</a>
            </li>
            <li>
              <a href="#stack">Stack</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Hero />
        <Numbers />
        <SyncFlow />
        <PulseStudio />
        <AlsoBuilt />
        <Stack />
        <OpenSource />
        <OneMoreThing />
        <Contact />
      </main>
      <footer className="footer">
        <p>Ivaylo Nanev</p>
        <a href={contact.siteSource}>Source for this site</a>
      </footer>
      <Observer />
      <Glow />
    </>
  );
}
