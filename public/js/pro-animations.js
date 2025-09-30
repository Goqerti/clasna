document.addEventListener('DOMContentLoaded', function() {

  // --- 1. "Daha Ətraflı" funksiyası ---
  const aboutSection = document.getElementById('about-section-content');
  const toggleBtn = document.getElementById('toggle-about-text');

  if (toggleBtn && aboutSection) {
    toggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      const isExpanded = aboutSection.classList.toggle('expanded');
      this.textContent = isExpanded ? 'Daha Az' : 'Daha Ətraflı';
    });
  }


  // --- 2. Rəqəmlərin artma animasiyası ---
  const statsSection = document.querySelector('.stats-section');
  
  const animateCounter = (element) => {
    const target = parseInt(element.getAttribute('data-target'), 10);
    const duration = 2000; // 2 saniyə
    let start = 0;
    const stepTime = Math.abs(Math.floor(duration / target));

    const timer = setInterval(() => {
      start += 1;
      element.textContent = start;
      if (start === target) {
        clearInterval(timer);
        element.textContent += '+'; // Sonda '+' işarəsini əlavə edir
      }
    }, stepTime);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counters = entry.target.querySelectorAll('.counter-anim');
        counters.forEach(counter => {
          if (!counter.classList.contains('animated')) {
            animateCounter(counter);
            counter.classList.add('animated');
          }
        });
      }
    });
  }, {
    threshold: 0.5
  });

  if (statsSection) {
    observer.observe(statsSection);
  }


  // --- 3. Naviqasiya panelinin sürüşdürmə zamanı dəyişməsi ---
  document.addEventListener('scroll', () => {
    const nav = document.querySelector('nav.navbar');
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });


  // --- 4. İnteraktiv bölmələr üçün Tilt Effekti ---
  const interactiveSections = document.querySelectorAll('.interactive-section');

  interactiveSections.forEach(section => {
      const content = section.querySelector('.interactive-content');
      if (!content) return;

      section.addEventListener('mousemove', (e) => {
          const { left, top, width, height } = section.getBoundingClientRect();
          const x = e.clientX - left;
          const y = e.clientY - top;

          const centerX = width / 2;
          const centerY = height / 2;

          const deltaX = (x - centerX) / centerX;
          const deltaY = (y - centerY) / centerY;

          const rotateY = deltaX * -8;
          const rotateX = deltaY * 8;

          content.style.transform = `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      section.addEventListener('mouseleave', () => {
          content.style.transform = 'perspective(1500px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
  });


  // --- 5. Avtomobil Kirayəsi Səhifəsi Animasiyaları ---
  const carAnimationSection = document.getElementById('car-animation-section');
  if (carAnimationSection) {
    const animatedCar = document.getElementById('animated-car');
    const carObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animatedCar.classList.add('in-view');
        }
      });
    }, { threshold: 0.4 });
    carObserver.observe(carAnimationSection);
  }

});