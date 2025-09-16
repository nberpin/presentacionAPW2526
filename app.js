class PresentationApp {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 10;
        this.slides = document.querySelectorAll('.slide');
        this.indicators = document.querySelectorAll('.indicator');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateSlideCounter();
        this.updateNavigationButtons();
        this.showSlide(0);
    }

    setupEventListeners() {
        // Navigation buttons
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());

        // Slide indicators
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // Touch/swipe support for mobile
        this.setupTouchEvents();
    }

    setupTouchEvents() {
        let startX = 0;
        let endX = 0;
        const minSwipeDistance = 50;

        const slidesWrapper = document.querySelector('.slides-wrapper');

        slidesWrapper.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        slidesWrapper.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe(startX, endX, minSwipeDistance);
        }, { passive: true });

        // Mouse drag support for desktop
        let isDragging = false;
        let mouseStartX = 0;

        slidesWrapper.addEventListener('mousedown', (e) => {
            isDragging = true;
            mouseStartX = e.clientX;
            slidesWrapper.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                e.preventDefault();
            }
        });

        document.addEventListener('mouseup', (e) => {
            if (isDragging) {
                const mouseEndX = e.clientX;
                this.handleSwipe(mouseStartX, mouseEndX, minSwipeDistance);
                isDragging = false;
                slidesWrapper.style.cursor = 'default';
            }
        });
    }

    handleSwipe(startX, endX, minDistance) {
        const distance = startX - endX;
        
        if (Math.abs(distance) < minDistance) return;

        if (distance > 0) {
            // Swipe left - next slide
            this.nextSlide();
        } else {
            // Swipe right - previous slide
            this.previousSlide();
        }
    }

    handleKeyPress(event) {
        switch(event.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
                event.preventDefault();
                this.nextSlide();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.previousSlide();
                break;
            case 'Home':
                event.preventDefault();
                this.goToSlide(0);
                break;
            case 'End':
                event.preventDefault();
                this.goToSlide(this.totalSlides - 1);
                break;
            case 'Escape':
                // Could be used for fullscreen toggle in the future
                break;
        }
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1) {
            this.goToSlide(this.currentSlide + 1);
        }
    }

    previousSlide() {
        if (this.currentSlide > 0) {
            this.goToSlide(this.currentSlide - 1);
        }
    }

    goToSlide(slideIndex) {
        if (slideIndex < 0 || slideIndex >= this.totalSlides) return;
        
        // Remove active class from current slide and indicator
        this.slides[this.currentSlide].classList.remove('active');
        this.indicators[this.currentSlide].classList.remove('active');
        
        // Add prev class for slide transition
        if (slideIndex < this.currentSlide) {
            this.slides[this.currentSlide].classList.add('prev');
        }
        
        // Update current slide
        this.currentSlide = slideIndex;
        
        // Show new slide with animation
        this.showSlide(slideIndex);
        
        // Update UI elements
        this.updateSlideCounter();
        this.updateNavigationButtons();
        this.updateIndicators();
        
        // Clean up prev class after transition
        setTimeout(() => {
            this.slides.forEach(slide => slide.classList.remove('prev'));
        }, 600);
    }

    showSlide(slideIndex) {
        // Reset all slides
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            if (index < slideIndex) {
                slide.style.transform = 'translateX(-100%)';
            } else if (index > slideIndex) {
                slide.style.transform = 'translateX(100%)';
            }
        });
        
        // Activate current slide
        setTimeout(() => {
            this.slides[slideIndex].classList.add('active');
            this.slides[slideIndex].style.transform = 'translateX(0)';
        }, 50);
    }

    updateSlideCounter() {
        this.currentSlideSpan.textContent = this.currentSlide + 1;
        this.totalSlidesSpan.textContent = this.totalSlides;
    }

    updateNavigationButtons() {
        this.prevBtn.disabled = this.currentSlide === 0;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides - 1;
    }

    updateIndicators() {
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentSlide);
        });
    }

    // Public API methods
    getCurrentSlide() {
        return this.currentSlide;
    }

    getTotalSlides() {
        return this.totalSlides;
    }

    // Auto-advance functionality (could be used for automatic presentations)
    startAutoAdvance(intervalMs = 5000) {
        this.autoAdvanceInterval = setInterval(() => {
            if (this.currentSlide < this.totalSlides - 1) {
                this.nextSlide();
            } else {
                this.stopAutoAdvance();
            }
        }, intervalMs);
    }

    stopAutoAdvance() {
        if (this.autoAdvanceInterval) {
            clearInterval(this.autoAdvanceInterval);
            this.autoAdvanceInterval = null;
        }
    }

    toggleAutoAdvance(intervalMs = 5000) {
        if (this.autoAdvanceInterval) {
            this.stopAutoAdvance();
        } else {
            this.startAutoAdvance(intervalMs);
        }
    }
}

// Utility functions for enhanced presentation features
class PresentationUtils {
    static addSlideTransitionEffects() {
        const slides = document.querySelectorAll('.slide');
        slides.forEach(slide => {
            slide.addEventListener('transitionstart', function() {
                this.classList.add('transitioning');
            });
            
            slide.addEventListener('transitionend', function() {
                this.classList.remove('transitioning');
            });
        });
    }

    static addFocusManagement() {
        // Ensure focus management for accessibility
        const slides = document.querySelectorAll('.slide');
        slides.forEach((slide, index) => {
            slide.setAttribute('tabindex', '-1');
            slide.setAttribute('role', 'tabpanel');
            slide.setAttribute('aria-label', `Diapositiva ${index + 1}`);
        });

        const indicators = document.querySelectorAll('.indicator');
        indicators.forEach((indicator, index) => {
            indicator.setAttribute('aria-label', `Ir a diapositiva ${index + 1}`);
            indicator.setAttribute('role', 'tab');
        });
    }

    static addProgressBar() {
        const header = document.querySelector('.nav-header');
        const progressBar = document.createElement('div');
        progressBar.className = 'progress-bar';
        progressBar.innerHTML = '<div class="progress-fill"></div>';
        
        const progressBarStyles = `
            .progress-bar {
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 3px;
                background: rgba(var(--color-brown-600-rgb), 0.2);
            }
            .progress-fill {
                height: 100%;
                background: var(--color-primary);
                transition: width 0.6s var(--ease-standard);
                width: 10%;
            }
        `;
        
        if (!document.querySelector('#progress-styles')) {
            const style = document.createElement('style');
            style.id = 'progress-styles';
            style.textContent = progressBarStyles;
            document.head.appendChild(style);
        }
        
        header.style.position = 'relative';
        header.appendChild(progressBar);
        
        return progressBar;
    }

    static updateProgress(currentSlide, totalSlides, progressBar) {
        if (progressBar) {
            const progressFill = progressBar.querySelector('.progress-fill');
            const percentage = ((currentSlide + 1) / totalSlides) * 100;
            progressFill.style.width = `${percentage}%`;
        }
    }
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the main presentation app
    const presentation = new PresentationApp();
    
    // Add enhanced features
    PresentationUtils.addSlideTransitionEffects();
    PresentationUtils.addFocusManagement();
    
    // Add progress bar
    const progressBar = PresentationUtils.addProgressBar();
    
    // Update progress bar when slide changes
    const originalGoToSlide = presentation.goToSlide.bind(presentation);
    presentation.goToSlide = function(slideIndex) {
        originalGoToSlide(slideIndex);
        PresentationUtils.updateProgress(this.currentSlide, this.totalSlides, progressBar);
    };
    
    // Initialize progress bar
    PresentationUtils.updateProgress(0, presentation.getTotalSlides(), progressBar);
    
    // Make presentation globally available for debugging/external control
    window.presentation = presentation;
    
    // Add some helpful console information
    console.log('📊 Presentación "Aplicaciones Web" iniciada');
    console.log('🎮 Controles disponibles:');
    console.log('   - Flechas izquierda/derecha: navegar diapositivas');
    console.log('   - Barra espaciadora: siguiente diapositiva');
    console.log('   - Inicio/Fin: primera/última diapositiva');
    console.log('   - Clic en números: ir a diapositiva específica');
    console.log('   - Deslizar/arrastrar: navegación táctil');
    console.log('💡 Acceso global: window.presentation');
});

// Handle orientation change on mobile devices
window.addEventListener('orientationchange', function() {
    setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
    }, 500);
});

// Prevent accidental page refresh/navigation
window.addEventListener('beforeunload', function(event) {
    const message = '¿Estás seguro de que quieres salir de la presentación?';
    event.returnValue = message;
    return message;
});