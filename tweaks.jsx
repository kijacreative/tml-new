/* Tweaks for Taylor Made Law homepage */
const { useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroBg": "lawyer-meeting",
  "heroLayout": "split",
  "displayFont": "DM Serif Display",
  "primaryColor": "#3a164d",
  "accentColor": "#a47864",
  "darkSections": "purple",
  "showConcierge": true,
  "showProductPeek": true
}/*EDITMODE-END*/;

const HERO_BG_OPTIONS = {
  "lawyer-meeting": "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=2000&q=80",
  "handshake": "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=2000&q=80",
  "network": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2000&q=80",
  "abstract": "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=2000&q=80"
};

function applyTweaks(t) {
  // Display font
  document.documentElement.style.setProperty('--font-display', `"${t.displayFont}", Georgia, serif`);
  // Primary color
  document.documentElement.style.setProperty('--accent-purple', t.primaryColor);
  document.documentElement.style.setProperty('--tml-crushed-purple-deep', t.primaryColor);
  document.documentElement.style.setProperty('--bg-inverse', t.primaryColor);
  // Accent
  document.documentElement.style.setProperty('--accent-mocha', t.accentColor);
  document.documentElement.style.setProperty('--tml-mocha-mousse', t.accentColor);
  // Hero bg
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    const url = HERO_BG_OPTIONS[t.heroBg] || HERO_BG_OPTIONS["lawyer-meeting"];
    heroBg.style.background =
      `linear-gradient(135deg, rgba(58, 22, 77, 0.94) 0%, rgba(106, 39, 113, 0.92) 45%, rgba(153, 51, 51, 0.86) 100%), url("${url}") center/cover`;
  }
  // Hero layout
  const heroInner = document.querySelector('.hero-inner');
  if (heroInner) {
    if (t.heroLayout === "centered") {
      heroInner.style.gridTemplateColumns = "1fr";
      heroInner.style.textAlign = "center";
      heroInner.style.maxWidth = "820px";
      heroInner.style.margin = "0 auto";
      const right = heroInner.querySelector('.hero-right');
      if (right) right.style.display = "none";
      const trust = heroInner.querySelector('.hero-trust');
      if (trust) trust.style.justifyContent = "center";
      const actions = heroInner.querySelector('.hero-actions');
      if (actions) actions.style.justifyContent = "center";
    } else {
      heroInner.style.gridTemplateColumns = "1.05fr 0.95fr";
      heroInner.style.textAlign = "";
      heroInner.style.maxWidth = "";
      heroInner.style.margin = "";
      const right = heroInner.querySelector('.hero-right');
      if (right) right.style.display = "";
      const trust = heroInner.querySelector('.hero-trust');
      if (trust) trust.style.justifyContent = "";
      const actions = heroInner.querySelector('.hero-actions');
      if (actions) actions.style.justifyContent = "";
    }
  }
  // Product peek
  const peek = document.querySelector('.hero-peek');
  if (peek) peek.style.display = t.showProductPeek ? "" : "none";
  // Dark sections palette
  document.querySelectorAll('.pa-section, .why').forEach(el => {
    if (t.darkSections === "cherry") {
      el.style.background = "#7a2929";
    } else if (t.darkSections === "ink") {
      el.style.background = "#1a1024";
    } else {
      el.style.background = t.primaryColor;
    }
  });
  // Concierge
  const conc = document.querySelector('.why-right');
  if (conc) conc.style.display = t.showConcierge ? "" : "none";
  if (conc && !t.showConcierge) {
    const grid = document.querySelector('.why-grid');
    if (grid) grid.style.gridTemplateColumns = "1fr";
  } else {
    const grid = document.querySelector('.why-grid');
    if (grid) grid.style.gridTemplateColumns = "";
  }
}

function App() {
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    applyTweaks(t);
    if (window.lucide) window.lucide.createIcons();
  }, [t]);

  return (
    <window.TweaksPanel title="Tweaks">
      <window.TweakSection title="Hero">
        <window.TweakRadio
          label="Layout"
          value={t.heroLayout}
          onChange={v => setTweak('heroLayout', v)}
          options={[
            { value: "split", label: "Split" },
            { value: "centered", label: "Centered" }
          ]}
        />
        <window.TweakSelect
          label="Background photo"
          value={t.heroBg}
          onChange={v => setTweak('heroBg', v)}
          options={[
            { value: "lawyer-meeting", label: "Lawyer Meeting" },
            { value: "handshake", label: "Handshake" },
            { value: "network", label: "Network / City" },
            { value: "abstract", label: "Abstract Connection" }
          ]}
        />
        <window.TweakToggle
          label="Show product peek card"
          value={t.showProductPeek}
          onChange={v => setTweak('showProductPeek', v)}
        />
      </window.TweakSection>

      <window.TweakSection title="Type">
        <window.TweakSelect
          label="Display font"
          value={t.displayFont}
          onChange={v => setTweak('displayFont', v)}
          options={[
            { value: "DM Serif Display", label: "DM Serif Display" },
            { value: "Playfair Display", label: "Playfair Display" },
            { value: "Cormorant Garamond", label: "Cormorant Garamond" },
            { value: "Montserrat", label: "Montserrat (sans)" }
          ]}
        />
      </window.TweakSection>

      <window.TweakSection title="Color">
        <window.TweakColor
          label="Primary"
          value={t.primaryColor}
          onChange={v => setTweak('primaryColor', v)}
          options={["#3a164d", "#6a2771", "#1a1024", "#4d2257"]}
        />
        <window.TweakColor
          label="Accent"
          value={t.accentColor}
          onChange={v => setTweak('accentColor', v)}
          options={["#a47864", "#993333", "#7d5a4a", "#c49b8a"]}
        />
        <window.TweakRadio
          label="Dark sections"
          value={t.darkSections}
          onChange={v => setTweak('darkSections', v)}
          options={[
            { value: "purple", label: "Purple" },
            { value: "cherry", label: "Cherry" },
            { value: "ink", label: "Ink" }
          ]}
        />
      </window.TweakSection>

      <window.TweakSection title="Brand">
        <window.TweakToggle
          label="Show Concierge feature"
          value={t.showConcierge}
          onChange={v => setTweak('showConcierge', v)}
        />
      </window.TweakSection>
    </window.TweaksPanel>
  );
}

// Ensure Google Fonts load for additional display fonts
(function injectFonts() {
  const id = "extra-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;1,400&family=Cormorant+Garamond:ital,wght@0,400;1,500&display=swap';
  document.head.appendChild(link);
})();

const root = ReactDOM.createRoot(document.getElementById('tweaks-root'));
root.render(<App />);
