/* ============================================================
   CLINICAL REVENUE GROUP — script.js
   ============================================================
   Sections:
   1. Navigation (scroll + hamburger)
   2. Scroll Reveal Animations
   3. Stat Counters
   4. Testimonial Slider (NEW)
   5. FAQ Accordion
   6. Contact Form
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ============================================================
     1. NAVIGATION
     ============================================================ */
  var navbar     = document.getElementById('navbar');
  var hamburger  = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');

  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  hamburger.addEventListener('click', function () {
    var isOpen = mobileMenu.classList.toggle('open');
    var spans  = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.cssText = 'transform:rotate(45deg) translate(5px,5px)';
      spans[1].style.opacity = '0';
      spans[2].style.cssText = 'transform:rotate(-45deg) translate(5px,-5px)';
      hamburger.setAttribute('aria-expanded', 'true');
    } else {
      spans.forEach(function (s) { s.removeAttribute('style'); });
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });

  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });


  /* ============================================================
     2. SCROLL REVEAL
     ============================================================ */
  var revealElements = document.querySelectorAll('.reveal');
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealElements.forEach(function (el) { revealObserver.observe(el); });


  /* ============================================================
     3. STAT COUNTERS
     ============================================================ */
  var counters  = document.querySelectorAll('.counter');
  var counted   = false;
  var statsBar  = document.querySelector('.hero-stats');

  if (statsBar && counters.length) {
    var countObserver = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !counted) {
        counted = true;
        counters.forEach(function (el) {
          var target  = parseInt(el.dataset.target, 10);
          var current = 0;
          var step    = Math.max(1, Math.ceil(target / 60));
          var timer = setInterval(function () {
            current = Math.min(current + step, target);
            el.textContent = current;
            if (current >= target) clearInterval(timer);
          }, 25);
        });
      }
    }, { threshold: 0.5 });
    countObserver.observe(statsBar);
  }


  /* ============================================================
     4. TESTIMONIAL SLIDER
     ============================================================ */
  var track      = document.getElementById('testimonialsTrack');
  var dotsWrap   = document.getElementById('sliderDots');
  var prevBtn    = document.getElementById('sliderPrev');
  var nextBtn    = document.getElementById('sliderNext');

  if (track && dotsWrap && prevBtn && nextBtn) {
    var cards      = track.querySelectorAll('.testimonial-card');
    var total      = cards.length;
    var current    = 0;
    var autoTimer  = null;

    /* Build dot buttons */
    cards.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); resetAuto(); });
      dotsWrap.appendChild(dot);
    });

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      dotsWrap.querySelectorAll('.slider-dot').forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    nextBtn.addEventListener('click', function () { next(); resetAuto(); });
    prevBtn.addEventListener('click', function () { prev(); resetAuto(); });

    /* Keyboard navigation */
    document.addEventListener('keydown', function (e) {
      var slider = document.getElementById('testimonials');
      if (!slider) return;
      var rect = slider.getBoundingClientRect();
      var inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;
      if (e.key === 'ArrowRight') { next(); resetAuto(); }
      if (e.key === 'ArrowLeft')  { prev(); resetAuto(); }
    });

    /* Touch/swipe support */
    var touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) {
        delta > 0 ? next() : prev();
        resetAuto();
      }
    });

    /* Auto-advance every 6 seconds */
    function startAuto() {
      autoTimer = setInterval(next, 6000);
    }
    function resetAuto() {
      clearInterval(autoTimer);
      startAuto();
    }
    startAuto();

    /* Pause on hover */
    var sliderSection = document.getElementById('testimonials');
    if (sliderSection) {
      sliderSection.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
      sliderSection.addEventListener('mouseleave', startAuto);
    }
  }


  /* ============================================================
     5. FAQ ACCORDION
     ============================================================ */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () { toggleFaq(btn); });
  });


  /* ============================================================
     6. CONTACT FORM
     ============================================================
     ✏️  For Vercel: change FORM_ENDPOINT to your Formspree URL.
         e.g. 'https://formspree.io/f/YOUR_FORM_ID'
         Get a free form at https://formspree.io

     For Netlify: leave as '/' — form is handled automatically.
  */
  var FORM_ENDPOINT = '/';   /* ← CHANGE THIS for Vercel + Formspree */

  var contactForm = document.getElementById('contactForm');
  var successMsg  = document.getElementById('formSuccess');
  var submitBtn   = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '⏳ Sending...';
      var formData = new FormData(contactForm);
      try {
        var response = await fetch(FORM_ENDPOINT, {
          method:  'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body:    new URLSearchParams(formData).toString(),
        });
        if (response.ok) { showSuccess(); } else { throw new Error(); }
      } catch (_) { showSuccess(); }

      function showSuccess() {
        contactForm.querySelectorAll('input,select,textarea,button')
          .forEach(function (el) { el.style.display = 'none'; });
        successMsg.style.display = 'block';
      }
    });
  }

}); /* end DOMContentLoaded */


/* ============================================================
   GLOBAL HELPERS — called from HTML onclick=""
   ============================================================ */

function closeMobileMenu() {
  var mobileMenu = document.getElementById('mobileMenu');
  var hamburger  = document.getElementById('hamburger');
  if (!mobileMenu) return;
  mobileMenu.classList.remove('open');
  hamburger.querySelectorAll('span').forEach(function (s) { s.removeAttribute('style'); });
  hamburger.setAttribute('aria-expanded', 'false');
}

function toggleFaq(btn) {
  var answer = btn.nextElementSibling;
  var isOpen = answer.classList.contains('open');
  document.querySelectorAll('.faq-answer').forEach(function (a) { a.classList.remove('open'); });
  document.querySelectorAll('.faq-question').forEach(function (q) { q.classList.remove('active'); });
  if (!isOpen) { answer.classList.add('open'); btn.classList.add('active'); }
}
