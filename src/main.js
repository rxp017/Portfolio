// Self-hosted Variable Fonts (Zero serif, full Archivo wdth + wght axes)
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/archivo/standard-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/doto';

// Vendor + Modular Zine Stylesheets
import 'aos/dist/aos.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/loader.css';
import './styles/nav.css';
import './styles/tunnel.css';
import './styles/modelcard.css';
import './styles/work.css';
import './styles/casefile.css';
import './styles/training.css';
import './styles/tour.css';
import './styles/receipts.css';
import './styles/contact.css';
import './styles/footer.css';
import './styles/swal.css';

import AOS from 'aos';
import { profile } from './data/profile.js';
import { initLoop, ScrollTrigger } from './core/loop.js';
import { initInteractions } from './fx/interactions.js';
import { runLoader } from './ui/loader.js';
import { initNav } from './ui/nav.js';
import { initTunnel } from './ui/tunnel.js';
import { initModelCard } from './ui/modelcard.js';
import { initCaseFile } from './ui/casefile.js';
import { initWork } from './ui/work.js';
import { initTraining } from './ui/training.js';
import { initTour } from './ui/tour.js';
import { initReceipts } from './ui/receipts.js';
import { initBrief } from './ui/brief.js';
import { initFooter } from './ui/footer.js';
import { initTooltipsGlobal } from './ui/tooltips.js';
import { initEasterEgg } from './ui/easterEgg.js';
import { initDelight } from './ui/delight.js';

function hydrateLinks() {
  const ghIds = ['nav-github', 'menu-github', 'footer-github'];
  ghIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = profile.links.github;
  });

  const liIds = ['menu-linkedin', 'footer-linkedin'];
  liIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = profile.links.linkedin;
  });
}

function boot() {
  hydrateLinks();
  const { reduced } = initLoop();

  initTooltipsGlobal();
  initNav();
  const tunnelCtrl = initTunnel();
  initModelCard();

  const caseFile = initCaseFile();
  initWork({ onOpenCase: (idx, el) => caseFile.open(idx, el) });
  initTraining();
  initTour();
  initReceipts();
  initBrief();
  initFooter({ onRunAgain: () => tunnelCtrl.playIntro() });
  initEasterEgg();
  initDelight({ getTunnelCtrl: () => tunnelCtrl });

  // Global micro-interactions initialized once after all section DOM is built
  initInteractions();

  // AOS scoped strictly to experimental branches
  AOS.init({
    once: true,
    duration: 550,
    easing: 'ease-out-cubic',
    disable: reduced
  });

  runLoader({
    onComplete: () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh(true);
      AOS.refreshHard();
      tunnelCtrl.playIntro();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
