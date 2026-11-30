document.addEventListener('DOMContentLoaded', () => {
    const WHATSAPP_PHONE = '523521616771';

    // 1. Año dinámico en el footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 2. Header sticky al hacer scroll y enlace activo
    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        let current = '';
        sections.forEach((section) => {
            const sectionTop = section.offsetTop - 130;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // 3. Menú móvil hamburguesa
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    menuToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    // 4. Filtro de galería de proyectos
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            galleryItems.forEach((item) => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.classList.remove('hide');
                } else {
                    item.classList.add('hide');
                }
            });
        });
    });

    // 5. Lightbox de galería
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const title = item.querySelector('h4').textContent;
            const category = item.querySelector('span').textContent;

            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = `${category} — ${title}`;
            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
    };

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
    });

    // 6. Calculadora de rendimiento de materiales (m² -> cajas / láminas)
    const calcMaterial = document.getElementById('calc-material');
    const calcArea = document.getElementById('calc-area');
    const calcOutput = document.getElementById('calc-output');
    const applyCalcBtn = document.getElementById('apply-calc-btn');
    const quoteProductSelect = document.getElementById('quote-product');
    const quoteDetails = document.getElementById('quote-details');

    let currentCalculationSummary = '';

    const updateCalculation = () => {
        const selectedOption = calcMaterial.options[calcMaterial.selectedIndex];
        const coverage = parseFloat(selectedOption.value);
        const unit = selectedOption.dataset.unit;
        const name = selectedOption.dataset.name;
        const area = Math.max(0.5, parseFloat(calcArea.value) || 0);

        const areaWithWaste = area * 1.1; // +10% por cortes y merma
        const unitsNeeded = Math.ceil(areaWithWaste / coverage);
        const totalCovered = (unitsNeeded * coverage).toFixed(2);

        currentCalculationSummary = `${unitsNeeded} ${unit} de ${name} para cubrir aprox. ${area} m² (${totalCovered} m² con 10% de merma).`;
        calcOutput.textContent = `${unitsNeeded} ${unit} (${totalCovered} m² totales)`;
    };

    calcMaterial.addEventListener('change', updateCalculation);
    calcArea.addEventListener('input', updateCalculation);
    updateCalculation();

    applyCalcBtn.addEventListener('click', () => {
        const selectedName = calcMaterial.options[calcMaterial.selectedIndex].dataset.name;
        for (let i = 0; i < quoteProductSelect.options.length; i++) {
            if (quoteProductSelect.options[i].value.includes(selectedName)) {
                quoteProductSelect.selectedIndex = i;
                break;
            }
        }
        quoteDetails.value = `Requiero cotización aproximada de: ${currentCalculationSummary}`;
        quoteDetails.focus();
    });

    // 7. Botones "Cotizar" en tarjetas de catálogo
    const selectProductBtns = document.querySelectorAll('.select-product-btn');
    selectProductBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const productName = btn.dataset.product;
            quoteProductSelect.value = productName;
            document.getElementById('cotizacion').scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => document.getElementById('client-name').focus(), 500);
        });
    });

    // 8. Envío del formulario de cotización hacia WhatsApp
    const quoteForm = document.getElementById('quote-form');
    const formFeedback = document.getElementById('form-feedback');

    quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('client-name').value.trim();
        const phone = document.getElementById('client-phone').value.trim();
        const city = document.getElementById('client-city').value.trim();
        const product = quoteProductSelect.value;
        const service = document.getElementById('quote-service').value;
        const details = quoteDetails.value.trim();

        if (!name || !phone || !details) {
            formFeedback.textContent = 'Por favor completa tu nombre, teléfono y los detalles de tu proyecto.';
            formFeedback.style.color = '#9B2C2C';
            return;
        }

        formFeedback.textContent = 'Abriendo WhatsApp con tu solicitud de cotización...';
        formFeedback.style.color = '#141413';

        const message = [
            `Hola *NUVARA*, me gustaría solicitar una cotización:`,
            `• *Nombre:* ${name}`,
            `• *Teléfono:* ${phone}`,
            `• *Ubicación:* ${city || 'No especificada'}`,
            `• *Producto:* ${product}`,
            `• *Servicio:* ${service}`,
            `• *Detalles del proyecto:* ${details}`
        ].join('\n');

        const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });

    // 9. Animaciones de aparición suave al hacer scroll
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
});