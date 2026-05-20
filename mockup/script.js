// Taylor Made Law — mockup runtime
// Handles sticky-nav scroll state and Lucide icon hydration.

(function () {
  const navWrap = document.getElementById('nav-wrap');
  if (navWrap) {
    const onScroll = () => {
      if (window.scrollY > 80) navWrap.classList.add('scrolled');
      else navWrap.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (window.lucide) window.lucide.createIcons();
})();
