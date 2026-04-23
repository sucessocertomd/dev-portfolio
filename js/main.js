/**
 * DEV PORTFOLIO - JavaScript Principal
 * Vanilla JS, modular, performático
 * @version 1.0.0
 */

(function() {
    'use strict';

    // ============================================
    // UTILITÁRIOS
    // ============================================

    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

    const debounce = (fn, delay) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
        };
    };

    const throttle = (fn, limit) => {
        let inThrottle;
        return (...args) => {
            if (!inThrottle) {
                fn.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    };

    // ============================================
    // LOADING SCREEN
    // ============================================

    const initLoading = () => {
        const loadingScreen = $('#loadingScreen');
        if (!loadingScreen) return;

        window.addEventListener('load', () => {
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                document.body.style.overflow = '';
            }, 500);
        });

        // Fallback: esconde após 3s mesmo se load não disparar
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 3000);
    };

    // ============================================
    // THEME MANAGEMENT
    // ============================================

    const initTheme = () => {
        const html = document.documentElement;
        const themeToggle = $('#themeToggle');

        const getPreferredTheme = () => {
            const saved = localStorage.getItem('theme');
            if (saved) return saved;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        };

        const setTheme = (theme) => {
            html.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
        };

        // Aplica tema inicial
        setTheme(getPreferredTheme());

        // Toggle
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const current = html.getAttribute('data-theme');
                setTheme(current === 'dark' ? 'light' : 'dark');
            });
        }

        // Listener para mudança de preferência do sistema
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                setTheme(e.matches ? 'dark' : 'light');
            }
        });
    };

    // ============================================
    // NAVIGATION
    // ============================================

    const initNavigation = () => {
        const header = $('#header');
        const navToggle = $('#navToggle');
        const navMenu = $('#navMenu');
        const navLinks = $$('.nav-link');

        // Header scroll effect
        let lastScroll = 0;

        const handleScroll = () => {
            const currentScroll = window.scrollY;

            if (currentScroll > 50) {
                header?.classList.add('scrolled');
            } else {
                header?.classList.remove('scrolled');
            }

            lastScroll = currentScroll;
        };

        window.addEventListener('scroll', throttle(handleScroll, 100), { passive: true });

        // Mobile menu toggle
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isExpanded);
                navMenu.classList.toggle('active');
                document.body.style.overflow = isExpanded ? '' : 'hidden';
            });

            // Fecha menu ao clicar em link
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navToggle.setAttribute('aria-expanded', 'false');
                    navMenu.classList.remove('active');
                    document.body.style.overflow = '';
                });
            });
        }

        // Active link on scroll
        const sections = $$('section[id]');

        const updateActiveLink = () => {
            const scrollPos = window.scrollY + 100;

            sections.forEach(section => {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                const id = section.getAttribute('id');

                if (scrollPos >= top && scrollPos < top + height) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        };

        window.addEventListener('scroll', throttle(updateActiveLink, 100), { passive: true });
    };

    // ============================================
    // SCROLL PROGRESS
    // ============================================

    const initScrollProgress = () => {
        const progressBar = $('#scrollProgressBar');
        const progressContainer = $('#scrollProgress');

        if (!progressBar) return;

        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;

            progressBar.style.width = `${progress}%`;

            if (scrollTop > 100) {
                progressContainer?.classList.add('visible');
            } else {
                progressContainer?.classList.remove('visible');
            }
        };

        window.addEventListener('scroll', throttle(updateProgress, 50), { passive: true });
    };

    // ============================================
    // BACK TO TOP
    // ============================================

    const initBackToTop = () => {
        const backToTop = $('#backToTop');
        if (!backToTop) return;

        const toggleVisibility = () => {
            if (window.scrollY > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        };

        window.addEventListener('scroll', throttle(toggleVisibility, 100), { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    };

    // ============================================
    // HERO CANVAS - PARTICLE SYSTEM
    // ============================================

    const initHeroCanvas = () => {
        const canvas = $('#heroCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let particles = [];
        let animationId = null;
        let mouseX = 0;
        let mouseY = 0;
        let isActive = true;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio, 2);
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
            ctx.scale(dpr, dpr);
        };

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.offsetWidth;
                this.y = Math.random() * canvas.offsetHeight;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.speedY = (Math.random() - 0.5) * 0.5;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.color = Math.random() > 0.5 ? '#6366f1' : '#8b5cf6';
            }

            update() {
                // Mouse interaction
                const dx = mouseX - this.x;
                const dy = mouseY - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    this.x -= dx * force * 0.02;
                    this.y -= dy * force * 0.02;
                }

                this.x += this.speedX;
                this.y += this.speedY;

                // Wrap around
                if (this.x < 0) this.x = canvas.offsetWidth;
                if (this.x > canvas.offsetWidth) this.x = 0;
                if (this.y < 0) this.y = canvas.offsetHeight;
                if (this.y > canvas.offsetHeight) this.y = 0;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.opacity;
                ctx.fill();
                ctx.globalAlpha = 1;
            }
        }

        const initParticles = () => {
            const count = Math.min(Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 15000), 100);
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        };

        const drawConnections = () => {
            const maxDist = 120;
            const maxConnections = 3;

            for (let i = 0; i < particles.length; i++) {
                let connections = 0;

                for (let j = i + 1; j < particles.length; j++) {
                    if (connections >= maxConnections) break;

                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDist) {
                        const opacity = (1 - dist / maxDist) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                        connections++;
                    }
                }
            }
        };

        const animate = () => {
            if (!isActive) return;

            ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

            particles.forEach(p => {
                p.update();
                p.draw();
            });

            drawConnections();

            animationId = requestAnimationFrame(animate);
        };

        // Mouse tracking
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
        });

        canvas.addEventListener('mouseleave', () => {
            mouseX = -1000;
            mouseY = -1000;
        });

        // Visibility API
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                isActive = false;
                if (animationId) cancelAnimationFrame(animationId);
            } else {
                isActive = true;
                animate();
            }
        });

        // Intersection Observer para pausar quando não visível
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    isActive = true;
                    animate();
                } else {
                    isActive = false;
                    if (animationId) cancelAnimationFrame(animationId);
                }
            });
        }, { threshold: 0.1 });

        observer.observe(canvas);

        // Init
        resize();
        initParticles();
        animate();

        window.addEventListener('resize', debounce(() => {
            resize();
            initParticles();
        }, 250));
    };

    // ============================================
    // TYPING EFFECT
    // ============================================

    const initTypingEffect = () => {
        const element = $('#typingText');
        if (!element) return;

        const words = [
            'experiências digitais',
            'interfaces modernas',
            'aplicações web',
            'soluções criativas',
            'produtos digitais'
        ];

        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let isWaiting = false;

        const type = () => {
            const currentWord = words[wordIndex];

            if (isDeleting) {
                element.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
            } else {
                element.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
            }

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(type, typeSpeed);
        };

        // Inicia após loading
        setTimeout(type, 1500);
    };

    // ============================================
    // COUNTER ANIMATION
    // ============================================

    const initCounters = () => {
        const counters = $$('[data-count]');
        if (!counters.length) return;

        const animateCounter = (el) => {
            const target = parseInt(el.getAttribute('data-count'));
            const duration = 2000;
            const start = performance.now();

            const update = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);

                // Ease out quart
                const ease = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(ease * target);

                el.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    el.textContent = target;
                }
            };

            requestAnimationFrame(update);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    if (!el.dataset.animated) {
                        el.dataset.animated = 'true';
                        animateCounter(el);
                    }
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => observer.observe(counter));
    };

    // ============================================
    // 3D TILT EFFECT
    // ============================================

    const initTiltEffect = () => {
        const cards = $$('[data-tilt]');
        if (!cards.length) return;

        // Desativa em touch devices
        if (window.matchMedia('(pointer: coarse)').matches) return;

        cards.forEach(card => {
            let rafId = null;

            const handleMouseMove = (e) => {
                if (rafId) cancelAnimationFrame(rafId);

                rafId = requestAnimationFrame(() => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;

                    const rotateX = ((y - centerY) / centerY) * -8;
                    const rotateY = ((x - centerX) / centerX) * 8;

                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
                });
            };

            const handleMouseLeave = () => {
                if (rafId) cancelAnimationFrame(rafId);
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
                card.style.transition = 'transform 0.5s ease';

                setTimeout(() => {
                    card.style.transition = '';
                }, 500);
            };

            card.addEventListener('mousemove', handleMouseMove);
            card.addEventListener('mouseleave', handleMouseLeave);
        });
    };

    // ============================================
    // SCROLL REVEAL ANIMATIONS
    // ============================================

    const initScrollReveal = () => {
        const revealElements = $$('.reveal, .reveal-scale, .reveal-left, .reveal-right');
        if (!revealElements.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    };

    // ============================================
    // TECHNOLOGIES DATA & GRID
    // ============================================

    const initTechGrid = () => {
        const techGrid = $('#techGrid');
        const techFilters = $$('.tech-filter');
        if (!techGrid) return;

        const technologies = [
            { name: 'React', icon: '⚛️', category: 'frontend' },
            { name: 'Next.js', icon: '▲', category: 'frontend' },
            { name: 'TypeScript', icon: '🔷', category: 'frontend' },
            { name: 'Vue.js', icon: '💚', category: 'frontend' },
            { name: 'Tailwind', icon: '🌊', category: 'frontend' },
            { name: 'HTML5', icon: '📄', category: 'frontend' },
            { name: 'CSS3', icon: '🎨', category: 'frontend' },
            { name: 'Sass', icon: '💅', category: 'frontend' },
            { name: 'Node.js', icon: '🟢', category: 'backend' },
            { name: 'Python', icon: '🐍', category: 'backend' },
            { name: 'PostgreSQL', icon: '🐘', category: 'backend' },
            { name: 'MongoDB', icon: '🍃', category: 'backend' },
            { name: 'Redis', icon: '🔴', category: 'backend' },
            { name: 'GraphQL', icon: '◈', category: 'backend' },
            { name: 'Docker', icon: '🐳', category: 'tools' },
            { name: 'Git', icon: '🔀', category: 'tools' },
            { name: 'Figma', icon: '🎭', category: 'tools' },
            { name: 'Vercel', icon: '▲', category: 'tools' },
            { name: 'AWS', icon: '☁️', category: 'tools' },
            { name: 'Jest', icon: '🃏', category: 'tools' },
        ];

        const renderTech = (filter = 'all') => {
            techGrid.innerHTML = '';

            const filtered = filter === 'all' 
                ? technologies 
                : technologies.filter(t => t.category === filter);

            filtered.forEach((tech, index) => {
                const item = document.createElement('div');
                item.className = 'tech-item';
                item.innerHTML = `
                    <div class="tech-item-icon">${tech.icon}</div>
                    <span class="tech-item-name">${tech.name}</span>
                    <span class="tech-item-category">${tech.category}</span>
                `;
                item.style.animationDelay = `${index * 50}ms`;
                techGrid.appendChild(item);

                // Trigger reflow para animação
                requestAnimationFrame(() => {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    requestAnimationFrame(() => {
                        item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    });
                });
            });
        };

        renderTech();

        // Filter click handlers
        techFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                techFilters.forEach(f => f.classList.remove('active'));
                filter.classList.add('active');
                renderTech(filter.dataset.filter);
            });
        });
    };

    // ============================================
    // PORTFOLIO DATA & GRID
    // ============================================

    const initPortfolio = () => {
        const portfolioGrid = $('#portfolioGrid');
        const portfolioFilters = $$('.portfolio-filter');
        if (!portfolioGrid) return;

        const projects = [
            {
                title: 'E-commerce Premium',
                category: 'ecommerce',
                description: 'Plataforma de e-commerce completa com checkout otimizado, integração com múltiplos gateways de pagamento e painel administrativo.',
                tags: ['React', 'Node.js', 'Stripe'],
                color: '#6366f1'
            },
            {
                title: 'SaaS Analytics',
                category: 'saas',
                description: 'Dashboard de analytics em tempo real com visualizações interativas, relatórios automatizados e API REST completa.',
                tags: ['Next.js', 'PostgreSQL', 'D3.js'],
                color: '#8b5cf6'
            },
            {
                title: 'Landing Page Conversão',
                category: 'landing',
                description: 'Landing page de alta conversão com A/B testing, animações scroll-triggered e otimização para Core Web Vitals.',
                tags: ['HTML5', 'GSAP', 'Vercel'],
                color: '#a855f7'
            },
            {
                title: 'App de Gestão',
                category: 'app',
                description: 'Aplicação web de gestão de projetos com Kanban, calendário integrado e notificações em tempo real.',
                tags: ['Vue.js', 'Firebase', 'PWA'],
                color: '#ec4899'
            },
            {
                title: 'Marketplace B2B',
                category: 'ecommerce',
                description: 'Marketplace B2B com catálogo de produtos, sistema de cotações e integração com ERPs.',
                tags: ['React', 'GraphQL', 'AWS'],
                color: '#f43f5e'
            },
            {
                title: 'Plataforma Educação',
                category: 'saas',
                description: 'Plataforma de ensino online com video player customizado, quizzes interativos e certificados digitais.',
                tags: ['Next.js', 'MongoDB', 'WebRTC'],
                color: '#f97316'
            }
        ];

        const renderPortfolio = (filter = 'all') => {
            portfolioGrid.innerHTML = '';

            const filtered = filter === 'all' 
                ? projects 
                : projects.filter(p => p.category === filter);

            filtered.forEach((project, index) => {
                const item = document.createElement('article');
                item.className = 'portfolio-item';
                item.innerHTML = `
                    <div class="portfolio-image" style="background: linear-gradient(135deg, ${project.color}20, ${project.color}05);">
                        <div style="display:flex;align-items:center;justify-content:center;height:100%;color:${project.color};font-size:3rem;font-weight:800;opacity:0.3;">
                            ${project.title.charAt(0)}
                        </div>
                        <div class="portfolio-overlay">
                            <div class="portfolio-info">
                                <span class="portfolio-category">${project.category}</span>
                                <h3 class="portfolio-title">${project.title}</h3>
                                <div class="portfolio-tags">
                                    ${project.tags.map(tag => `<span>${tag}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="portfolio-content">
                        <h3 class="portfolio-title">${project.title}</h3>
                        <p class="portfolio-description">${project.description}</p>
                        <a href="#" class="portfolio-link">
                            Ver detalhes
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M5 12h14M12 5l7 7-7 7"/>
                            </svg>
                        </a>
                    </div>
                `;

                item.style.opacity = '0';
                item.style.transform = 'translateY(30px)';
                portfolioGrid.appendChild(item);

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        item.style.transition = `opacity 0.5s ease ${index * 100}ms, transform 0.5s ease ${index * 100}ms`;
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    });
                });
            });
        };

        renderPortfolio();

        portfolioFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                portfolioFilters.forEach(f => f.classList.remove('active'));
                filter.classList.add('active');
                renderPortfolio(filter.dataset.filter);
            });
        });
    };

    // ============================================
    // TIMELINE PROGRESS
    // ============================================

    const initTimeline = () => {
        const timelineProgress = $('#timelineProgress');
        const steps = $$('.timeline-step');
        if (!timelineProgress || !steps.length) return;

        const updateTimeline = () => {
            const timelineRect = timelineProgress.parentElement.getBoundingClientRect();
            const viewportHeight = window.innerHeight;

            // Calcula progresso baseado na posição do viewport
            const timelineTop = timelineRect.top;
            const timelineHeight = timelineRect.height;

            let progress = 0;

            if (timelineTop < viewportHeight) {
                const visibleHeight = viewportHeight - timelineTop;
                progress = Math.min((visibleHeight / (timelineHeight + viewportHeight * 0.5)) * 100, 100);
            }

            timelineProgress.style.height = `${progress}%`;

            // Ativa steps visíveis
            steps.forEach(step => {
                const rect = step.getBoundingClientRect();
                if (rect.top < viewportHeight * 0.7) {
                    step.classList.add('active');
                }
            });
        };

        window.addEventListener('scroll', throttle(updateTimeline, 50), { passive: true });
        updateTimeline();
    };

    // ============================================
    // CONTACT FORM
    // ============================================

    const initContactForm = () => {
        const form = $('#contactForm');
        if (!form) return;

        const submitBtn = $('#submitBtn');
        const formSuccess = $('#formSuccess');

        const validators = {
            name: {
                el: $('#name'),
                error: $('#nameError'),
                validate: (val) => {
                    if (!val) return 'Nome é obrigatório';
                    if (val.length < 2) return 'Nome deve ter pelo menos 2 caracteres';
                    return '';
                }
            },
            email: {
                el: $('#email'),
                error: $('#emailError'),
                validate: (val) => {
                    if (!val) return 'Email é obrigatório';
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(val)) return 'Email inválido';
                    return '';
                }
            },
            project: {
                el: $('#project'),
                error: $('#projectError'),
                validate: (val) => {
                    if (!val) return 'Selecione um tipo de projeto';
                    return '';
                }
            },
            message: {
                el: $('#message'),
                error: $('#messageError'),
                validate: (val) => {
                    if (!val) return 'Mensagem é obrigatória';
                    if (val.length < 10) return 'Mensagem deve ter pelo menos 10 caracteres';
                    return '';
                }
            }
        };

        const validateField = (field) => {
            const val = field.el.value.trim();
            const error = field.validate(val);

            if (error) {
                field.el.classList.add('error');
                field.el.classList.remove('success');
                field.error.textContent = error;
                return false;
            } else {
                field.el.classList.remove('error');
                field.el.classList.add('success');
                field.error.textContent = '';
                return true;
            }
        };

        // Validação em tempo real
        Object.values(validators).forEach(field => {
            field.el.addEventListener('blur', () => validateField(field));
            field.el.addEventListener('input', () => {
                if (field.el.classList.contains('error')) {
                    validateField(field);
                }
            });
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const isValid = Object.values(validators).every(validateField);
            if (!isValid) return;

            // Simula envio
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            await new Promise(resolve => setTimeout(resolve, 1500));

            submitBtn.classList.remove('loading');
            submitBtn.classList.add('success');
            submitBtn.querySelector('.btn-text').textContent = 'Enviado!';

            form.style.display = 'none';
            formSuccess.classList.add('visible');

            // Reset após 5s
            setTimeout(() => {
                form.reset();
                form.style.display = 'flex';
                formSuccess.classList.remove('visible');
                submitBtn.classList.remove('success');
                submitBtn.querySelector('.btn-text').textContent = 'Enviar Mensagem';
                submitBtn.disabled = false;

                Object.values(validators).forEach(field => {
                    field.el.classList.remove('success', 'error');
                });
            }, 5000);
        });
    };

    // ============================================
    // INSPECTOR PANEL
    // ============================================

    const initInspector = () => {
        const toggle = $('#inspectorToggle');
        const panel = $('#inspectorPanel');
        const close = $('#inspectorClose');

        if (!toggle || !panel) return;

        const openPanel = () => {
            panel.classList.add('visible');
            panel.setAttribute('aria-hidden', 'false');
            updateInspectorData();
        };

        const closePanel = () => {
            panel.classList.remove('visible');
            panel.setAttribute('aria-hidden', 'true');
        };

        toggle.addEventListener('click', openPanel);
        close?.addEventListener('click', closePanel);

        // Fecha ao clicar fora
        document.addEventListener('click', (e) => {
            if (panel.classList.contains('visible') && 
                !panel.contains(e.target) && 
                !toggle.contains(e.target)) {
                closePanel();
            }
        });

        // Theme buttons dentro do inspector
        const themeBtns = $$('.theme-btn');
        themeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                document.documentElement.setAttribute('data-theme', theme);
                localStorage.setItem('theme', theme);

                themeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Reduce motion toggle
        const reduceMotionToggle = $('#reduceMotion');
        if (reduceMotionToggle) {
            reduceMotionToggle.addEventListener('change', (e) => {
                if (e.target.checked) {
                    document.documentElement.style.setProperty('--transition-fast', '0.01ms');
                    document.documentElement.style.setProperty('--transition-base', '0.01ms');
                    document.documentElement.style.setProperty('--transition-slow', '0.01ms');
                } else {
                    document.documentElement.style.removeProperty('--transition-fast');
                    document.documentElement.style.removeProperty('--transition-base');
                    document.documentElement.style.removeProperty('--transition-slow');
                }
            });
        }

        // Atualiza dados do inspector
        const updateInspectorData = () => {
            const viewportSize = $('#viewportSize');
            const scrollPos = $('#scrollPosition');
            const onlineStatus = $('#onlineStatus');
            const domNodes = $('#domNodes');
            const memoryUsage = $('#memoryUsage');

            if (viewportSize) {
                viewportSize.textContent = `${window.innerWidth}x${window.innerHeight}`;
            }
            if (scrollPos) {
                scrollPos.textContent = `${Math.round(window.scrollY)}px`;
            }
            if (onlineStatus) {
                onlineStatus.textContent = navigator.onLine ? '🟢 Online' : '🔴 Offline';
                onlineStatus.style.color = navigator.onLine ? 'var(--success)' : 'var(--error)';
            }
            if (domNodes) {
                domNodes.textContent = document.getElementsByTagName('*').length;
            }
            if (memoryUsage && performance.memory) {
                const used = Math.round(performance.memory.usedJSHeapSize / 1048576);
                memoryUsage.textContent = `${used} MB`;
            }
        };

        // Atualiza periodicamente
        setInterval(updateInspectorData, 2000);

        // Atualiza scroll em tempo real
        window.addEventListener('scroll', throttle(() => {
            const scrollPos = $('#scrollPosition');
            if (scrollPos) scrollPos.textContent = `${Math.round(window.scrollY)}px`;
        }, 100), { passive: true });
    };

    // ============================================
    // LIGHTHOUSE SCORES ANIMATION
    // ============================================

    const initLighthouseScores = () => {
        const scores = $$('.score-ring-progress');
        if (!scores.length) return;

        const animateScore = (el) => {
            const score = parseInt(el.dataset.score);
            const circumference = 2 * Math.PI * 45; // r=45
            const offset = circumference - (score / 100) * circumference;

            el.style.strokeDashoffset = offset;

            // Anima o número
            const valueEl = el.parentElement.nextElementSibling;
            if (valueEl) {
                let current = 0;
                const duration = 1500;
                const start = performance.now();

                const update = (now) => {
                    const elapsed = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const ease = 1 - Math.pow(1 - progress, 3);
                    current = Math.floor(ease * score);
                    valueEl.textContent = current;

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        valueEl.textContent = score;
                    }
                };

                requestAnimationFrame(update);
            }
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.animated) {
                    entry.target.dataset.animated = 'true';
                    animateScore(entry.target);
                }
            });
        }, { threshold: 0.5 });

        scores.forEach(score => observer.observe(score));
    };

    // ============================================
    // PERFORMANCE METRICS
    // ============================================

    const initPerformanceMetrics = () => {
        const loadTimeEl = $('#loadTime');
        const fcpEl = $('#fcpTime');
        const lcpEl = $('#lcpTime');
        const clsEl = $('#clsScore');
        const bundleEl = $('#bundleSize');

        // Load Time
        if (loadTimeEl) {
            window.addEventListener('load', () => {
                const timing = performance.timing;
                const loadTime = timing.loadEventEnd - timing.navigationStart;
                loadTimeEl.textContent = `${loadTime}ms`;
            });
        }

        // FCP
        if (fcpEl) {
            new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const fcp = entries.find(e => e.name === 'first-contentful-paint');
                if (fcp) {
                    fcpEl.textContent = `${Math.round(fcp.startTime)}ms`;
                }
            }).observe({ entryTypes: ['paint'] });
        }

        // LCP
        if (lcpEl) {
            new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                lcpEl.textContent = `${Math.round(lastEntry.startTime)}ms`;
            }).observe({ entryTypes: ['largest-contentful-paint'] });
        }

        // CLS
        if (clsEl) {
            let clsValue = 0;
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                }
                clsEl.textContent = clsValue.toFixed(4);
            }).observe({ entryTypes: ['layout-shift'] });
        }

        // Bundle size (estimativa)
        if (bundleEl) {
            const scripts = document.querySelectorAll('script[src]');
            const styles = document.querySelectorAll('link[rel="stylesheet"]');
            let totalSize = 0;

            // Estimativa baseada em conteúdo
            const htmlSize = document.documentElement.outerHTML.length;
            totalSize += htmlSize;

            scripts.forEach(s => {
                if (s.src.includes('main.js')) totalSize += 35000;
            });
            styles.forEach(s => {
                if (s.href.includes('styles.css')) totalSize += 50000;
            });

            bundleEl.textContent = `${(totalSize / 1024).toFixed(1)} KB`;
        }
    };

    // ============================================
    // TECH CONSTELLATION CANVAS
    // ============================================

    const initTechConstellation = () => {
        const canvas = $('#techConstellation');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let nodes = [];
        let animationId = null;
        let isActive = false;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio, 2);
            const rect = canvas.parentElement.getBoundingClientRect();
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.scale(dpr, dpr);
        };

        const createNodes = () => {
            nodes = [];
            const count = Math.min(Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 20000), 50);

            for (let i = 0; i < count; i++) {
                nodes.push({
                    x: Math.random() * canvas.offsetWidth,
                    y: Math.random() * canvas.offsetHeight,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: (Math.random() - 0.5) * 0.3,
                    size: Math.random() * 2 + 1
                });
            }
        };

        const draw = () => {
            if (!isActive) return;

            ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

            // Atualiza posições
            nodes.forEach(node => {
                node.x += node.vx;
                node.y += node.vy;

                if (node.x < 0 || node.x > canvas.offsetWidth) node.vx *= -1;
                if (node.y < 0 || node.y > canvas.offsetHeight) node.vy *= -1;
            });

            // Desenha conexões
            const maxDist = 150;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDist) {
                        const opacity = (1 - dist / maxDist) * 0.1;
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            // Desenha nodes
            nodes.forEach(node => {
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(99, 102, 241, 0.3)';
                ctx.fill();
            });

            animationId = requestAnimationFrame(draw);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    isActive = true;
                    draw();
                } else {
                    isActive = false;
                    if (animationId) cancelAnimationFrame(animationId);
                }
            });
        }, { threshold: 0.1 });

        resize();
        createNodes();
        observer.observe(canvas);

        window.addEventListener('resize', debounce(() => {
            resize();
            createNodes();
        }, 250));
    };

    // ============================================
    // SERVICE WORKER REGISTRATION (PWA)
    // ============================================

    const initServiceWorker = () => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js')
                .then(registration => {
                    console.log('SW registered:', registration.scope);
                })
                .catch(error => {
                    console.log('SW registration failed:', error);
                });
        }
    };

    // ============================================
    // ONLINE/OFFLINE STATUS
    // ============================================

    const initOnlineStatus = () => {
        const updateStatus = () => {
            const statusText = $('#statusText');
            const badgeDot = $('.badge-dot');

            if (!navigator.onLine) {
                if (statusText) statusText.textContent = 'Modo offline';
                if (badgeDot) {
                    badgeDot.style.background = 'var(--warning)';
                    badgeDot.style.animation = 'none';
                }
            } else {
                if (statusText) statusText.textContent = 'Disponível para projetos';
                if (badgeDot) {
                    badgeDot.style.background = 'var(--success)';
                    badgeDot.style.animation = '';
                }
            }
        };

        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
    };

    // ============================================
    // KEYBOARD NAVIGATION
    // ============================================

    const initKeyboardNav = () => {
        document.addEventListener('keydown', (e) => {
            // Escape fecha menus e painéis
            if (e.key === 'Escape') {
                const navMenu = $('#navMenu');
                const navToggle = $('#navToggle');
                const inspectorPanel = $('#inspectorPanel');

                if (navMenu?.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    navToggle?.setAttribute('aria-expanded', 'false');
                    document.body.style.overflow = '';
                }

                if (inspectorPanel?.classList.contains('visible')) {
                    inspectorPanel.classList.remove('visible');
                }
            }
        });
    };

    // ============================================
    // INITIALIZATION
    // ============================================

    const init = () => {
        initLoading();
        initTheme();
        initNavigation();
        initScrollProgress();
        initBackToTop();
        initHeroCanvas();
        initTypingEffect();
        initCounters();
        initTiltEffect();
        initScrollReveal();
        initTechGrid();
        initPortfolio();
        initTimeline();
        initContactForm();
        initInspector();
        initLighthouseScores();
        initPerformanceMetrics();
        initTechConstellation();
        initServiceWorker();
        initOnlineStatus();
        initKeyboardNav();

        console.log('%c🔧 Dev Portfolio', 'font-size: 24px; font-weight: bold; color: #6366f1;');
        console.log('%cConstruído com Vanilla JS, CSS Moderno e muito ❤️', 'font-size: 14px; color: #a0a0b0;');
        console.log('%cAbra o painel técnico (canto inferior esquerdo) para explorar!', 'font-size: 12px; color: #6366f1;');
    };

    // DOM Ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
