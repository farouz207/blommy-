// auth-animations.js - Animations premium pour la page d'authentification

class AuthAnimations {
    constructor() {
        this.initParticles();
        this.initAnimations();
        this.initTestimonialSlider();
        this.initLiveCounter();
    }

    // Particules animées en arrière-plan
    initParticles() {
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: { value: 80, density: { enable: true, value_area: 800 } },
                    color: { value: "#ffffff" },
                    shape: { type: "circle" },
                    opacity: { value: 0.3, random: true },
                    size: { value: 3, random: true },
                    line_linked: {
                        enable: true,
                        distance: 150,
                        color: "#667eea",
                        opacity: 0.2,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 2,
                        direction: "none",
                        random: true,
                        straight: false,
                        out_mode: "out",
                        bounce: false
                    }
                },
                interactivity: {
                    detect_on: "canvas",
                    events: {
                        onhover: { enable: true, mode: "repulse" },
                        onclick: { enable: true, mode: "push" }
                    }
                }
            });
        }
    }

    // Animations d'entrée des éléments
    initAnimations() {
        // Animation des cartes
        const cards = document.querySelectorAll('.auth-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });

        // Animation des features
        const features = document.querySelectorAll('.feature-item');
        features.forEach((feature, index) => {
            feature.style.animationDelay = `${index * 0.2}s`;
        });

        // Hover sur les boutons sociaux
        const socialBtns = document.querySelectorAll('.social-btn');
        socialBtns.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'translateY(-5px) scale(1.02)';
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translateY(0) scale(1)';
            });
        });

        // Animation de l'avatar
        const avatarPreview = document.getElementById('avatar-preview');
        if (avatarPreview) {
            avatarPreview.addEventListener('mouseenter', () => {
                avatarPreview.style.transform = 'scale(1.05) rotate(5deg)';
            });
            avatarPreview.addEventListener('mouseleave', () => {
                avatarPreview.style.transform = 'scale(1) rotate(0deg)';
            });
        }

        // Animation des couleurs d'avatar
        const colorOptions = document.querySelectorAll('.color-option');
        colorOptions.forEach(option => {
            option.addEventListener('click', function() {
                colorOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                
                // Animation
                this.style.transform = 'scale(1.3)';
                setTimeout(() => {
                    this.style.transform = 'scale(1.1)';
                }, 200);
                
                // Mettre à jour l'avatar
                const color = this.dataset.color;
                const avatar = document.getElementById('avatar-preview');
                avatar.style.background = color;
                
                // Animation de changement de couleur
                avatar.style.animation = 'none';
                setTimeout(() => {
                    avatar.style.animation = 'pulse 0.5s ease';
                }, 10);
            });
        });

        // Toggle password avec animation
        const toggleButtons = document.querySelectorAll('.toggle-password');
        toggleButtons.forEach(button => {
            button.addEventListener('click', function() {
                const input = this.parentElement.querySelector('input');
                const icon = this.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                    
                    // Animation
                    this.style.transform = 'scale(1.2)';
                    setTimeout(() => {
                        this.style.transform = 'scale(1)';
                    }, 200);
                } else {
                    input.type = 'password';
                    icon.className = 'fas fa-eye';
                    
                    // Animation
                    this.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        this.style.transform = 'scale(1)';
                    }, 200);
                }
            });
        });

        // Animation de saisie du pseudo
        const usernameInput = document.getElementById('signup-username');
        if (usernameInput) {
            usernameInput.addEventListener('input', function() {
                const length = this.value.length;
                const counter = document.getElementById('username-length');
                if (counter) {
                    counter.textContent = length;
                    
                    // Animation du compteur
                    counter.style.transform = 'scale(1.2)';
                    counter.style.color = length >= 3 ? '#06D6A0' : '#FF6B6B';
                    setTimeout(() => {
                        counter.style.transform = 'scale(1)';
                    }, 200);
                }
            });
        }

        // Animation de la force du mot de passe
        const passwordInput = document.getElementById('signup-password');
        if (passwordInput) {
            passwordInput.addEventListener('input', this.animatePasswordStrength.bind(this));
        }
    }

    // Animer l'indicateur de force du mot de passe
    animatePasswordStrength(event) {
        const password = event.target.value;
        const bars = document.querySelectorAll('.strength-bar');
        const text = document.getElementById('strength-text');
        
        let score = 0;
        let strength = 'Très faible';
        let color = '#FF6B6B';
        
        // Calcul du score
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        // Animation des barres
        bars.forEach((bar, index) => {
            if (index < score) {
                const barColor = this.getStrengthColor(score);
                bar.style.background = barColor;
                bar.style.boxShadow = `0 0 10px ${barColor}`;
                bar.style.transform = 'scaleY(1.2)';
                
                setTimeout(() => {
                    bar.style.transform = 'scaleY(1)';
                }, 300);
            } else {
                bar.style.background = 'rgba(255, 255, 255, 0.1)';
                bar.style.boxShadow = 'none';
            }
        });
        
        // Mise à jour du texte
        switch(score) {
            case 1:
                strength = 'Faible';
                color = '#FF9F1C';
                break;
            case 2:
                strength = 'Moyen';
                color = '#FFD166';
                break;
            case 3:
                strength = 'Bon';
                color = '#06D6A0';
                break;
            case 4:
                strength = 'Très fort';
                color = '#04A777';
                break;
        }
        
        if (text) {
            text.textContent = strength;
            text.style.color = color;
            text.style.transform = 'scale(1.1)';
            
            setTimeout(() => {
                text.style.transform = 'scale(1)';
            }, 200);
        }
    }

    getStrengthColor(score) {
        switch(score) {
            case 1: return '#FF6B6B';
            case 2: return '#FF9F1C';
            case 3: return '#FFD166';
            case 4: return '#06D6A0';
            default: return '#667eea';
        }
    }

    // Slider des témoignages
    initTestimonialSlider() {
        const testimonials = document.querySelectorAll('.testimonial');
        const dots = document.querySelectorAll('.dot');
        let currentIndex = 0;

        if (testimonials.length === 0) return;

        function showTestimonial(index) {
            testimonials.forEach(testimonial => {
                testimonial.classList.remove('active');
            });
            dots.forEach(dot => {
                dot.classList.remove('active');
            });

            testimonials[index].classList.add('active');
            dots[index].classList.add('active');
            currentIndex = index;
        }

        // Animation automatique
        setInterval(() => {
            let nextIndex = (currentIndex + 1) % testimonials.length;
            showTestimonial(nextIndex);
        }, 5000);

        // Contrôles des dots
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showTestimonial(index);
            });
        });
    }

    // Compteur de joueurs en ligne (animation)
    initLiveCounter() {
        const counterElement = document.getElementById('online-count');
        if (!counterElement) return;

        // Simuler un compteur dynamique
        let count = 1247;
        
        setInterval(() => {
            // Variation aléatoire ±5
            const change = Math.floor(Math.random() * 11) - 5;
            count = Math.max(1000, count + change);
            
            // Animation du compteur
            counterElement.style.transform = 'scale(1.1)';
            counterElement.style.textShadow = '0 0 15px rgba(6, 214, 160, 0.7)';
            
            setTimeout(() => {
                counterElement.textContent = count.toLocaleString();
                counterElement.style.transform = 'scale(1)';
                counterElement.style.textShadow = '0 0 10px rgba(6, 214, 160, 0.5)';
            }, 200);
        }, 3000);

        // Animation de pulse régulière
        setInterval(() => {
            counterElement.style.animation = 'none';
            setTimeout(() => {
                counterElement.style.animation = 'pulse 2s infinite';
            }, 10);
        }, 10000);
    }

    // Switch entre cartes avec animation
    static switchCard(cardId) {
        const cards = document.querySelectorAll('.auth-card');
        const targetCard = document.getElementById(cardId);

        // Animation de sortie
        cards.forEach(card => {
            if (card.classList.contains('active')) {
                card.style.animation = 'cardExit 0.4s ease forwards';
                
                setTimeout(() => {
                    card.classList.remove('active');
                    card.style.animation = '';
                }, 400);
            }
        });

        // Animation d'entrée
        setTimeout(() => {
            targetCard.classList.add('active');
            targetCard.style.animation = 'cardEnter 0.4s ease forwards';
            
            setTimeout(() => {
                targetCard.style.animation = '';
            }, 400);
        }, 400);
    }

    // Afficher une notification stylisée
    static showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-${icons[type] || 'info-circle'}"></i>
            </div>
            <div class="notification-content">${message}</div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(notification);

        // Animation d'entrée
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Fermeture
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            AuthAnimations.hideNotification(notification);
        });

        // Fermeture automatique
        if (duration > 0) {
            setTimeout(() => {
                AuthAnimations.hideNotification(notification);
            }, duration);
        }

        return notification;
    }

    // Cacher une notification avec animation
    static hideNotification(notification) {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }

    // Afficher le loader
    static showLoader() {
        const loader = document.getElementById('loading-overlay');
        if (loader) {
            loader.classList.add('active');
        }
    }

    // Cacher le loader
    static hideLoader() {
        const loader = document.getElementById('loading-overlay');
        if (loader) {
            loader.classList.remove('active');
        }
    }

    // Animation de validation de formulaire
    static animateFormSuccess(form) {
        const inputs = form.querySelectorAll('input');
        const button = form.querySelector('button[type="submit"]');
        
        // Animation des inputs
        inputs.forEach((input, index) => {
            setTimeout(() => {
                input.style.borderBottomColor = '#06D6A0';
                input.style.boxShadow = '0 2px 0 #06D6A0';
                
                setTimeout(() => {
                    input.style.borderBottomColor = '';
                    input.style.boxShadow = '';
                }, 1000);
            }, index * 100);
        });
        
        // Animation du bouton
        if (button) {
            button.style.background = 'linear-gradient(135deg, #06D6A0 0%, #04A777 100%)';
            button.querySelector('.btn-icon').innerHTML = '<i class="fas fa-check"></i>';
            
            setTimeout(() => {
                button.style.background = '';
                button.querySelector('.btn-icon').innerHTML = '<i class="fas fa-rocket"></i>';
            }, 1500);
        }
    }
}

// Styles d'animation supplémentaires
const style = document.createElement('style');
style.textContent = `
    @keyframes cardExit {
        0% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translateY(-30px) scale(0.95);
            opacity: 0;
        }
    }
    
    @keyframes cardEnter {
        0% {
            transform: translateY(30px) scale(0.95);
            opacity: 0;
        }
        100% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
    }
    
    .auth-card.exiting {
        animation: cardExit 0.4s ease forwards;
    }
    
    .auth-card.entering {
        animation: cardEnter 0.4s ease forwards;
    }
`;
document.head.appendChild(style);

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    window.authAnimations = new AuthAnimations();
});