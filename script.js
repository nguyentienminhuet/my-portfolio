/* ⚡ Widescreen Student Notebook Interactive Script */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 🔊 Synthetic Paper Flip Sound Effect Generator (Web Audio API)
    // ==========================================
    function playPaperSound() {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            const audioCtx = new AudioContextClass();
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            
            // Create a short buffer of white noise to simulate paper friction (0.15s duration)
            const bufferSize = audioCtx.sampleRate * 0.15;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            
            // Soft random noise generation
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noiseNode = audioCtx.createBufferSource();
            noiseNode.buffer = buffer;
            
            // Low-pass filter to make it sound soft and cozy like physical paper friction
            const filterNode = audioCtx.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(600, audioCtx.currentTime); // Low frequency rub
            filterNode.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.12);
            
            // Gain node to smoothly fade the audio out with zero clipping
            const gainNode = audioCtx.createGain();
            gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // Whisper volume
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
            
            noiseNode.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            noiseNode.start();
        } catch (e) {
            // Quietly fail if browser blocks context before user gesture
        }
    }

    // Attach cozy paper sounds to all tactile accordion buttons and links
    const summaries = document.querySelectorAll('summary');
    summaries.forEach(s => s.addEventListener('click', playPaperSound));

    const paperTacts = document.querySelectorAll('.view-evidence, .download-report, .btn, .nav-links a, .toc-item a');
    paperTacts.forEach(tact => tact.addEventListener('click', playPaperSound));

    // ==========================================
    // 1. ⚡ Soft Scroll Reveal System (Intersection Observer)
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');
    
    // Automatically apply incremental transition delays for grid elements and bubbles
    const grids = document.querySelectorAll('.goals-grid, .reflection-grid, .mini-stats, .pipeline-flow');
    grids.forEach(grid => {
        const children = grid.querySelectorAll('.reveal');
        children.forEach((child, index) => {
            child.style.transitionDelay = `${index * 0.08}s`;
        });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                
                // If it is a statistic bubble, trigger counting animation
                const stats = entry.target.querySelectorAll('.bubble-num');
                if (stats.length > 0) {
                    stats.forEach(stat => animateCounter(stat));
                }
                if (entry.target.classList.contains('bubble-num')) {
                    animateCounter(entry.target);
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });


    // ==========================================
    // 2. 📊 Dynamic Stats Counter Animation
    // ==========================================
    function animateCounter(counterElement) {
        if (counterElement.classList.contains('counted')) return;
        counterElement.classList.add('counted');
        
        const target = parseInt(counterElement.getAttribute('data-target'), 10);
        const duration = 1200; // 1.2 seconds counting duration
        const startTime = performance.now();
        
        function updateCounter(currentTime) {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Decelerating ease curve
            const easeProgress = progress * (2 - progress);
            const currentValue = Math.floor(easeProgress * target);
            
            if (target === 100) {
                counterElement.textContent = currentValue + '%';
            } else {
                counterElement.textContent = currentValue;
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                if (target === 100) {
                    counterElement.textContent = '100%';
                } else {
                    counterElement.textContent = target;
                }
            }
        }
        
        requestAnimationFrame(updateCounter);
    }


    // ==========================================
    // 3. 🖼️ Smart Accordion Auto-Open & Lightbox Modal
    // ==========================================
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    
    const projectCases = document.querySelectorAll('.project-case');
    
    projectCases.forEach(projectCase => {
        const imageWrapper = projectCase.querySelector('.image-wrapper');
        const viewLink = projectCase.querySelector('.view-evidence');
        const title = projectCase.querySelector('h2').textContent;
        
        // Find the specific details section containing evidence (the 3rd one)
        const detailsBlocks = projectCase.querySelectorAll('details');
        const evidenceDetails = detailsBlocks[2]; // Index 2 is the 3rd details block (Trích dẫn/Bảo mật)
        
        function openCaseLightbox(e) {
            e.preventDefault();
            const imgSrc = imageWrapper.getAttribute('data-src');
            
            // 1. Auto-expand the corresponding details accordion if closed
            if (evidenceDetails && !evidenceDetails.open) {
                evidenceDetails.open = true;
            }
            
            // 2. Open full-screen Lightbox
            lightboxImg.src = imgSrc;
            lightboxCaption.textContent = `${title}`;
            
            lightboxImg.onerror = () => {
                lightboxImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="%23f4f3ee"><rect width="800" height="450" rx="12" fill="%23f4f3ee" stroke="%23f97316" stroke-width="2" stroke-dasharray="6"/><text x="50%" y="42%" dominant-baseline="middle" text-anchor="middle" fill="%232d2b27" font-family="sans-serif" font-size="22" font-weight="bold">BẠN CHƯA UP ẢNH MINH CHỨNG</text><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="%236e6a62" font-family="sans-serif" font-size="15">Vui lòng lưu ảnh chụp màn hình bài tập vào:</text><text x="50%" y="64%" dominant-baseline="middle" text-anchor="middle" fill="%233b82f6" font-family="monospace" font-size="14" font-weight="bold">' + imgSrc + '</text></svg>';
            };
            
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // prevent background scrolling
        }
        
        imageWrapper.addEventListener('click', openCaseLightbox);
        viewLink.addEventListener('click', openCaseLightbox);
    });

    // Close Lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; // restore scroll
        setTimeout(() => {
            lightboxImg.src = '';
        }, 300);
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });


    // ==========================================
    // 4. ⚓ Scroll-Spy (Navbar Link Active Synchronization)
    // ==========================================
    const sections = document.querySelectorAll('header, .project-case, #reflection');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= (sectionTop - 250)) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === '#hero' && currentSectionId === 'hero') {
                link.classList.add('active');
            } else if (href === '#projects' && currentSectionId.startsWith('bt')) {
                link.classList.add('active');
            } else if (href === '#reflection' && currentSectionId === 'reflection') {
                link.classList.add('active');
            }
        });
        
        // Add subtle shadow to navbar when scrolled down
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 40) {
            navbar.style.boxShadow = '0 6px 20px rgba(120, 115, 100, 0.05)';
            navbar.style.padding = '0.7rem 0';
        } else {
            navbar.style.boxShadow = 'none';
            navbar.style.padding = '0';
        }
    });

    // ==========================================
    // 🖨️ Auto-expand Accordions for Clean PDF Printing
    // ==========================================
    window.addEventListener('beforeprint', () => {
        const allDetails = document.querySelectorAll('details');
        allDetails.forEach(detail => {
            detail.dataset.wasOpen = detail.open;
            detail.open = true;
        });
    });

    window.addEventListener('afterprint', () => {
        const allDetails = document.querySelectorAll('details');
        allDetails.forEach(detail => {
            if (detail.dataset.wasOpen === 'true') {
                detail.open = true;
            } else {
                detail.open = false;
            }
            delete detail.dataset.wasOpen;
        });
    });
});
