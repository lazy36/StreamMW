// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functions
    initMobileMenu();
    initSmoothScrolling();
    initAnimations();
    initMusicPlayer();
    initContactForm();
    initCustomBeatForm();
    initProfessionalHeader();
    initProfessionalHero();
    initLoadingAnimation();
    initSearchForm();
    initBackToTop();
});

// Mobile Menu Toggle
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Smooth Scrolling for Navigation Links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.offsetTop;
                const offsetPosition = elementPosition - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Scroll Animations
function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('loading');
            }
        });
    }, observerOptions);
    
    // Observe all sections and cards
    document.querySelectorAll('section, .music-card, .beat-card, .team-member').forEach(el => {
        observer.observe(el);
    });
}

// Music Player Functionality
function initMusicPlayer() {
    // Play button functionality
    document.querySelectorAll('.play-btn, .control-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active state from all buttons
            document.querySelectorAll('.play-btn, .control-btn').forEach(b => {
                b.classList.remove('playing');
                if (b.querySelector('i')) {
                    b.querySelector('i').classList.remove('fa-pause');
                    b.querySelector('i').classList.add('fa-play');
                }
            });
            
            // Toggle current button
            if (this.classList.contains('playing')) {
                this.classList.remove('playing');
                if (this.querySelector('i')) {
                    this.querySelector('i').classList.remove('fa-pause');
                    this.querySelector('i').classList.add('fa-play');
                }
            } else {
                this.classList.add('playing');
                if (this.querySelector('i')) {
                    this.querySelector('i').classList.remove('fa-play');
                    this.querySelector('i').classList.add('fa-pause');
                }
            }
            
            // Add visual feedback
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Heart/Like button functionality
    document.querySelectorAll('.control-btn').forEach(btn => {
        if (btn.querySelector('.fa-heart')) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const heartIcon = this.querySelector('.fa-heart');
                
                if (heartIcon.classList.contains('fas')) {
                    heartIcon.classList.remove('fas');
                    heartIcon.classList.add('far');
                    this.style.color = '#ffffff';
                } else {
                    heartIcon.classList.remove('far');
                    heartIcon.classList.add('fas');
                    this.style.color = '#ff6b6b';
                }
            });
        }
    });
    
    // Buy Now buttons
    document.querySelectorAll('.btn').forEach(btn => {
        if (btn.textContent.includes('Buy Now') || btn.textContent.includes('Preview')) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Add loading state
                const originalText = this.textContent;
                this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                this.disabled = true;
                
                // Simulate processing
                setTimeout(() => {
                    this.innerHTML = originalText;
                    this.disabled = false;
                    
                    // Show success message
                    showNotification(
                        originalText.includes('Buy') ? 'Purchase successful!' : 'Preview started!',
                        'success'
                    );
                }, 2000);
            });
        }
    });
}

// Custom Beat Request Form Handling
function initCustomBeatForm() {
    const beatRequestForm = document.querySelector('.beat-request-form');
    const genreSelect = document.getElementById('genre');
    const durationSelect = document.getElementById('duration');
    const complexitySelect = document.getElementById('complexity');
    const usageSelect = document.getElementById('usage');
    const priceMinSpan = document.querySelector('.price-min');
    const priceMaxSpan = document.querySelector('.price-max');
    
    // Pricing matrix for Malawian market
    const pricing = {
        duration: {
            '30sec': { min: 8000, max: 20000 },   // MK8,000 - MK20,000
            '1min': { min: 12000, max: 25000 },   // MK12,000 - MK25,000
            '2min': { min: 18000, max: 35000 },   // MK18,000 - MK35,000
            '3min': { min: 25000, max: 50000 }    // MK25,000 - MK50,000
        },
        complexity: {
            'basic': { multiplier: 1 },
            'standard': { multiplier: 1.5 },
            'premium': { multiplier: 2.5 }
        },
        usage: {
            'basic': { multiplier: 1 },
            'premium': { multiplier: 1.8 },
            'exclusive': { multiplier: 3 }
        },
        genre: {
            'hip-hop': { multiplier: 1 },
            'trap': { multiplier: 1 },
            'rnb': { multiplier: 1.2 },
            'pop': { multiplier: 1.3 },
            'electronic': { multiplier: 1.4 },
            'jazz': { multiplier: 1.8 },
            'rock': { multiplier: 1.5 },
            'reggae': { multiplier: 1.3 },
            'country': { multiplier: 1.4 },
            'afrobeats': { multiplier: 1.2 },
            'amapiano': { multiplier: 1.3 },
            'other': { multiplier: 1.5 }
        }
    };
    
    function calculatePrice() {
        const genre = genreSelect.value;
        const duration = durationSelect.value;
        const complexity = complexitySelect.value;
        const usage = usageSelect.value;
        
        if (!duration || !complexity || !usage || !genre) {
            priceMinSpan.textContent = 'MK0';
            priceMaxSpan.textContent = 'MK0';
            return;
        }
        
        const basePricing = pricing.duration[duration];
        const genreMultiplier = pricing.genre[genre]?.multiplier || 1;
        const complexityMultiplier = pricing.complexity[complexity]?.multiplier || 1;
        const usageMultiplier = pricing.usage[usage]?.multiplier || 1;
        
        const totalMultiplier = genreMultiplier * complexityMultiplier * usageMultiplier;
        
        const minPrice = Math.round(basePricing.min * totalMultiplier);
        const maxPrice = Math.round(basePricing.max * totalMultiplier);
        
        priceMinSpan.textContent = `MK${minPrice.toLocaleString()}`;
        priceMaxSpan.textContent = `MK${maxPrice.toLocaleString()}`;
        
        // Add animation effect
        const priceRange = document.querySelector('.price-range');
        priceRange.style.transform = 'scale(1.05)';
        setTimeout(() => {
            priceRange.style.transform = 'scale(1)';
        }, 200);
    }
    
    // Add event listeners for price calculation
    if (genreSelect && durationSelect && complexitySelect && usageSelect) {
        [genreSelect, durationSelect, complexitySelect, usageSelect].forEach(select => {
            select.addEventListener('change', calculatePrice);
        });
    }
    
    // Form submission
    if (beatRequestForm) {
        beatRequestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const genre = formData.get('genre');
            const duration = formData.get('duration');
            const complexity = formData.get('complexity');
            const usage = formData.get('usage');
            const details = formData.get('details');
            const email = formData.get('email');
            
            // Validate required fields
            if (!genre || !duration || !complexity || !usage || !email) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Request...';
            submitBtn.disabled = true;
            
            // Simulate form submission
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Reset form
                this.reset();
                
                // Reset price display
                priceMinSpan.textContent = 'MK0';
                priceMaxSpan.textContent = 'MK0';
                
                // Show success message
                showNotification(
                    'Custom beat request submitted successfully! We\'ll get back to you within 24 hours with a detailed quote.',
                    'success'
                );
                
                // Optional: Scroll to contact section
                setTimeout(() => {
                    document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
                }, 2000);
            }, 2500);
        });
    }
}

// Professional Header Functionality
function initProfessionalHeader() {
    initHeaderCart();
    initHeaderSearch();
    initMobileHeaderMenu();
    initHeaderScrollEffects();
}

// Header Cart Functionality
function initHeaderCart() {
    const cartButton = document.getElementById('cartButton');
    const cartDropdown = document.getElementById('cartDropdown');
    const cartClose = document.getElementById('cartClose');
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCheckout = document.getElementById('cartCheckout');
    
    let cart = [];
    let isCartOpen = false;
    
    // Toggle cart dropdown
    if (cartButton && cartDropdown) {
        cartButton.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleCart();
        });
    }
    
    // Close cart
    if (cartClose) {
        cartClose.addEventListener('click', function() {
            closeCart();
        });
    }
    
    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        if (isCartOpen && !cartDropdown.contains(e.target) && !cartButton.contains(e.target)) {
            closeCart();
        }
    });
    
    // Checkout functionality
    if (cartCheckout) {
        cartCheckout.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty!', 'error');
                return;
            }
            
            // Store cart data for payment page
            localStorage.setItem('cartData', JSON.stringify(cart));
            
            showNotification('Redirecting to secure payment...', 'success');
            closeCart();
            
            // Redirect to payment page
            setTimeout(() => {
                window.location.href = 'payment.html';
            }, 1500);
        });
    }
    
    function toggleCart() {
        if (isCartOpen) {
            closeCart();
        } else {
            openCart();
        }
    }
    
    function openCart() {
        cartDropdown.classList.add('show');
        isCartOpen = true;
        updateCartDisplay();
    }
    
    function closeCart() {
        cartDropdown.classList.remove('show');
        isCartOpen = false;
    }
    
    function addToCart(item) {
        const existingItem = cart.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...item, quantity: 1 });
        }
        
        updateCartDisplay();
        showNotification(`${item.name} added to cart!`, 'success');
    }
    
    function removeFromCart(itemId) {
        cart = cart.filter(item => item.id !== itemId);
        updateCartDisplay();
        showNotification('Item removed from cart', 'success');
    }
    
    function updateCartDisplay() {
        // Update cart count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.classList.toggle('empty', totalItems === 0);
        
        // Update cart items display
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <a href="#buy" class="btn btn-primary btn-small">Browse Beats</a>
                </div>
            `;
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h5>${item.name}</h5>
                        <p>${item.artist}</p>
                        <span class="cart-item-price">${item.price}</span>
                    </div>
                    <div class="cart-item-controls">
                        <button class="cart-item-remove" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('');
            
            // Add remove functionality
            cartItems.querySelectorAll('.cart-item-remove').forEach(btn => {
                btn.addEventListener('click', function() {
                    removeFromCart(this.dataset.id);
                });
            });
        }
        
        // Update total (convert to MWK if needed)
        const total = cart.reduce((sum, item) => {
            const price = parseInt(item.price.replace(/[^\d]/g, ''));
            return sum + (price * item.quantity);
        }, 0);
        cartTotal.textContent = `MK${total.toLocaleString()}`;
        
        // Update localStorage for payment page
        localStorage.setItem('cartTotal', total.toString());
    }
    
    // Add to cart functionality for buy buttons
    document.querySelectorAll('.btn').forEach(btn => {
        if (btn.textContent.includes('Buy Now')) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const beatCard = this.closest('.beat-card');
                if (beatCard) {
                    const item = {
                        id: Date.now() + Math.random(),
                        name: beatCard.querySelector('h3').textContent,
                        artist: beatCard.querySelector('p').textContent,
                        price: beatCard.querySelector('.price').textContent
                    };
                    
                    // Add to cart and immediately go to payment if single item
                    addToCart(item);
                    
                    // Store single item for quick purchase
                    localStorage.setItem('cartData', JSON.stringify([{...item, quantity: 1}]));
                    const price = parseInt(item.price.replace(/[^\d]/g, ''));
                    const processingFee = Math.round(price * 0.03);
                    const total = price + processingFee;
                    localStorage.setItem('cartTotal', total.toString());
                    
                    // Show notification and redirect to payment
                    showNotification(`${item.name} added! Redirecting to payment...`, 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'payment.html';
                    }, 1500);
                }
            });
        }
    });
}

// Header Search Functionality
function initHeaderSearch() {
    const headerSearchForm = document.querySelector('.header-search-form');
    const headerSearchInput = document.querySelector('.header-search-input');
    const headerSearchResults = document.querySelector('.header-search-results');
    
    if (!headerSearchForm || !headerSearchInput || !headerSearchResults) return;
    
    // Use existing search data
    const searchData = [
        { type: 'beat', title: 'Hip Hop Beat #1', artist: 'DJ MixMaster', category: 'Hip Hop', price: 'MK15,000' },
        { type: 'beat', title: 'Trap Beat #2', artist: 'BeatMaker Pro', category: 'Trap', price: 'MK15,000' },
        { type: 'beat', title: 'R&B Vibes', artist: 'SoulBeats', category: 'R&B', price: 'MK15,000' },
        { type: 'beat', title: 'Premium Hip Hop Beat', artist: 'Urban Sounds', category: 'Hip Hop', price: 'MK15,000' },
        { type: 'beat', title: 'Melodic Trap Beat', artist: 'MelodyMaker', category: 'Trap', price: 'MK15,000' },
        { type: 'beat', title: 'Chill Lo-Fi Beat', artist: 'ChillVibes', category: 'Lo-Fi', price: 'MK15,000' },
        { type: 'beat', title: 'Afro, Amapiano, & Afropiano', artist: 'Producer', category: 'Afrobeats', price: 'MK10,000' },
        { type: 'service', title: 'Custom Beats', artist: 'Request your own genre', category: 'Service', price: 'From MK8,000' }
    ];
    
    // Search input event listener
    headerSearchInput.addEventListener('input', function() {
        const query = this.value.trim().toLowerCase();
        
        if (query.length === 0) {
            hideHeaderSearchResults();
            return;
        }
        
        if (query.length >= 2) {
            performHeaderSearch(query, searchData);
        }
    });
    
    // Form submit handler
    headerSearchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const query = headerSearchInput.value.trim();
        
        if (query) {
            showNotification(`Searching for "${query}"...`, 'success');
            headerSearchInput.blur();
            hideHeaderSearchResults();
        }
    });
    
    // Hide results when clicking outside
    document.addEventListener('click', function(e) {
        if (!headerSearchForm.contains(e.target)) {
            hideHeaderSearchResults();
        }
    });
    
    function performHeaderSearch(query, data) {
        const results = data.filter(item => 
            item.title.toLowerCase().includes(query) ||
            item.artist.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query)
        );
        
        displayHeaderSearchResults(results, query);
    }
    
    function displayHeaderSearchResults(results, query) {
        if (results.length === 0) {
            headerSearchResults.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-search" style="margin-bottom: 10px; font-size: 2rem; color: #666;"></i>
                    <p>No results found for "${query}"</p>
                </div>
            `;
        } else {
            let html = results.slice(0, 6).map(item => `
                <div class="search-result-item" data-type="${item.type}">
                    <div class="search-result-icon">
                        <i class="fas ${item.type === 'beat' ? 'fa-music' : 'fa-cogs'}"></i>
                    </div>
                    <div class="search-result-info">
                        <h4>${item.title}</h4>
                        <p>${item.artist}${item.price ? ' • ' + item.price : ''}</p>
                    </div>
                </div>
            `).join('');
            
            headerSearchResults.innerHTML = html;
            
            // Add click handlers
            headerSearchResults.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', function() {
                    const title = this.querySelector('h4').textContent;
                    const type = this.dataset.type;
                    
                    headerSearchInput.value = title;
                    hideHeaderSearchResults();
                    
                    if (type === 'beat') {
                        showNotification(`Opening "${title}"...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#buy').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    } else if (type === 'service') {
                        showNotification(`Opening ${title} section...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#custom-beats').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    }
                });
            });
        }
        
        showHeaderSearchResults();
    }
    
    function showHeaderSearchResults() {
        headerSearchResults.classList.add('show');
    }
    
    function hideHeaderSearchResults() {
        headerSearchResults.classList.remove('show');
    }
}

// Mobile Header Menu
function initMobileHeaderMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const headerMenu = document.querySelector('.header-menu');
    const headerNavLinks = document.querySelectorAll('.header-nav-link');
    
    if (mobileToggle && headerMenu) {
        // Toggle mobile menu
        mobileToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            this.classList.toggle('active');
            headerMenu.classList.toggle('mobile-active');
            
            // Prevent body scroll when menu is open
            if (headerMenu.classList.contains('mobile-active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on links
        headerNavLinks.forEach(link => {
            link.addEventListener('click', function() {
                mobileToggle.classList.remove('active');
                headerMenu.classList.remove('mobile-active');
                document.body.style.overflow = '';
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!headerMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
                if (headerMenu.classList.contains('mobile-active')) {
                    mobileToggle.classList.remove('active');
                    headerMenu.classList.remove('mobile-active');
                    document.body.style.overflow = '';
                }
            }
        });
        
        // Handle dropdown menus in mobile
        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                
                // On mobile, show/hide the dropdown
                if (window.innerWidth <= 768) {
                    const dropdown = this.closest('.dropdown');
                    const dropdownMenu = dropdown.querySelector('.header-dropdown-menu');
                    
                    // Toggle dropdown visibility
                    dropdown.classList.toggle('mobile-open');
                    
                    // Rotate arrow
                    const arrow = this.querySelector('i');
                    if (dropdown.classList.contains('mobile-open')) {
                        arrow.style.transform = 'rotate(180deg)';
                        dropdownMenu.style.display = 'block';
                    } else {
                        arrow.style.transform = 'rotate(0deg)';
                        dropdownMenu.style.display = 'none';
                    }
                }
            });
        });
        
        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                mobileToggle.classList.remove('active');
                headerMenu.classList.remove('mobile-active');
                document.body.style.overflow = '';
                
                // Reset dropdown states
                const dropdowns = document.querySelectorAll('.dropdown');
                dropdowns.forEach(dropdown => {
                    dropdown.classList.remove('mobile-open');
                    const dropdownMenu = dropdown.querySelector('.header-dropdown-menu');
                    const arrow = dropdown.querySelector('.dropdown-toggle i');
                    if (dropdownMenu) dropdownMenu.style.display = '';
                    if (arrow) arrow.style.transform = '';
                });
            }
        });
    }
}

// Header Scroll Effects
function initHeaderScrollEffects() {
    const header = document.querySelector('.professional-header');
    
    if (header) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                header.style.background = 'linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95))';
                header.style.backdropFilter = 'blur(20px)';
            } else {
                header.style.background = 'linear-gradient(135deg, #1a1a2e, #16213e)';
                header.style.backdropFilter = 'blur(15px)';
            }
        });
    }
}

// Professional Hero Section Functionality
function initProfessionalHero() {
    initHeroPlayer();
    initHeroAnimations();
    initHeroInteractions();
}

// Hero Player Functionality
function initHeroPlayer() {
    const playBtn = document.querySelector('.main-play');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const likeBtn = document.querySelector('.like-btn');
    const shareBtn = document.querySelector('.share-btn');
    const cartBtn = document.querySelector('.cart-btn');
    const volumeSlider = document.querySelector('.volume-slider');
    const waveformProgress = document.querySelector('.waveform-progress');
    
    let isPlaying = false;
    let isLiked = false;
    
    // Play/Pause functionality
    if (playBtn) {
        playBtn.addEventListener('click', function() {
            isPlaying = !isPlaying;
            const icon = this.querySelector('i');
            
            if (isPlaying) {
                icon.classList.remove('fa-play');
                icon.classList.add('fa-pause');
                this.style.background = 'linear-gradient(135deg, #ff6b6b, #ff5252)';
                
                // Animate waveform
                const waveBars = document.querySelectorAll('.hero-player .wave-bar');
                waveBars.forEach(bar => {
                    bar.style.animationPlayState = 'running';
                });
                
                showNotification('Playing: Premium Hip Hop Beat', 'success');
            } else {
                icon.classList.remove('fa-pause');
                icon.classList.add('fa-play');
                this.style.background = 'linear-gradient(135deg, #00d4ff, #0099cc)';
                
                // Pause waveform animation
                const waveBars = document.querySelectorAll('.hero-player .wave-bar');
                waveBars.forEach(bar => {
                    bar.style.animationPlayState = 'paused';
                });
                
                showNotification('Paused', 'success');
            }
        });
    }
    
    // Previous track
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            showNotification('Previous track', 'success');
            // Add visual feedback
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    }
    
    // Next track
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            showNotification('Next track', 'success');
            // Add visual feedback
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    }
    
    // Like functionality
    if (likeBtn) {
        likeBtn.addEventListener('click', function() {
            isLiked = !isLiked;
            const icon = this.querySelector('i');
            
            if (isLiked) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                this.style.background = 'rgba(255, 107, 107, 0.3)';
                this.style.color = '#ff6b6b';
                showNotification('Added to favorites!', 'success');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                this.style.background = 'rgba(255, 255, 255, 0.1)';
                this.style.color = '#cccccc';
                showNotification('Removed from favorites', 'success');
            }
        });
    }
    
    // Share functionality
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            // Simulate share options
            showNotification('Share options opened', 'success');
            
            // Add visual feedback
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    }
    
    // Add to cart functionality
    if (cartBtn) {
        cartBtn.addEventListener('click', function() {
            // Simulate adding to cart
            const item = {
                id: 'hero-beat-' + Date.now(),
                name: 'Premium Hip Hop Beat',
                artist: 'by Urban Sounds',
                price: 'MK15,000'
            };
            
            showNotification('Added to cart!', 'success');
            
            // Add visual feedback
            this.style.background = 'rgba(0, 212, 255, 0.3)';
            this.style.color = '#00d4ff';
            this.style.transform = 'scale(1.2)';
            
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 200);
        });
    }
    
    // Volume control
    if (volumeSlider) {
        volumeSlider.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width * 100;
            const volumeFill = this.querySelector('.volume-fill');
            
            if (volumeFill) {
                volumeFill.style.width = percent + '%';
                showNotification(`Volume: ${Math.round(percent)}%`, 'success');
            }
        });
    }
}

// Hero Animations
function initHeroAnimations() {
    // Intersection Observer for scroll-triggered animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe hero elements
    const heroElements = document.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-stats, .hero-actions, .hero-features, .hero-player');
    heroElements.forEach(el => observer.observe(el));
    
    // Parallax effect for floating icons
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        const floatingIcons = document.querySelectorAll('.floating-icon');
        floatingIcons.forEach((icon, index) => {
            const speed = 0.2 + (index * 0.1);
            icon.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
    
    // Enhanced waveform animation
    const waveBars = document.querySelectorAll('.hero-player .wave-bar');
    waveBars.forEach((bar, index) => {
        bar.style.animationDelay = `${index * 0.1}s`;
        
        // Random height variation
        setInterval(() => {
            if (bar.closest('.hero-player')) {
                const randomHeight = Math.random() * 80 + 20;
                bar.style.height = randomHeight + '%';
            }
        }, 1500 + (index * 200));
    });
}

// Hero Interactions
function initHeroInteractions() {
    // Hero action buttons
    const heroButtons = document.querySelectorAll('.hero-actions .btn');
    heroButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const href = this.getAttribute('href');
            const buttonText = this.querySelector('span').textContent;
            
            // Add loading state
            const originalContent = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Loading...</span>';
            this.style.pointerEvents = 'none';
            
            setTimeout(() => {
                this.innerHTML = originalContent;
                this.style.pointerEvents = 'auto';
                
                // Navigate to section
                if (href.startsWith('#')) {
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                        showNotification(`Navigating to ${buttonText}`, 'success');
                    }
                }
            }, 1000);
        });
    });
    
    // Feature pills hover effects
    const featurePills = document.querySelectorAll('.feature-pill');
    featurePills.forEach(pill => {
        pill.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.05)';
        });
        
        pill.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Stats counter animation
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateNumber(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(stat);
    });
    
    function animateNumber(element) {
        const finalNumber = element.textContent;
        const numericValue = parseInt(finalNumber.replace(/[^\d]/g, ''));
        const suffix = finalNumber.replace(/[\d]/g, '');
        
        let currentNumber = 0;
        const increment = numericValue / 50;
        
        const timer = setInterval(() => {
            currentNumber += increment;
            if (currentNumber >= numericValue) {
                currentNumber = numericValue;
                clearInterval(timer);
            }
            element.textContent = Math.floor(currentNumber) + suffix;
        }, 30);
    }
}

// Contact Form Handling
function initContactForm() {
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const name = this.querySelector('input[type="text"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const message = this.querySelector('textarea').value;
            
            // Validate form
            if (!name || !email || !message) {
                showNotification('Please fill in all fields.', 'error');
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
            
            // Simulate form submission
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Reset form
                this.reset();
                
                // Show success message
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
            }, 2000);
        });
    }
}

// Notification System
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #00d4ff, #0099cc)' : 'linear-gradient(135deg, #ff6b6b, #ff5252)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 350px;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Loading Animation
function initLoadingAnimation() {
    // Add loading class to elements as they come into view
    const elements = document.querySelectorAll('section, .music-card, .beat-card, .team-member');
    
    elements.forEach((element, index) => {
        setTimeout(() => {
            element.classList.add('loading');
        }, index * 100);
    });
}

// Search Form Functionality
function initSearchForm() {
    const searchForm = document.querySelector('.search-form');
    const searchInput = document.querySelector('.search-input');
    const searchResults = document.querySelector('.search-results');
    
    // Sample data for search
    const searchData = [
        { type: 'beat', title: 'Hip Hop Beat #1', artist: 'DJ MixMaster', category: 'Hip Hop', price: '$29.99' },
        { type: 'beat', title: 'Trap Beat #2', artist: 'BeatMaker Pro', category: 'Trap', price: '$24.99' },
        { type: 'beat', title: 'R&B Vibes', artist: 'SoulBeats', category: 'R&B', price: '$19.99' },
        { type: 'beat', title: 'Premium Hip Hop Beat', artist: 'Urban Sounds', category: 'Hip Hop', price: '$29.99' },
        { type: 'beat', title: 'Melodic Trap Beat', artist: 'MelodyMaker', category: 'Trap', price: '$24.99' },
        { type: 'beat', title: 'Chill Lo-Fi Beat', artist: 'ChillVibes', category: 'Lo-Fi', price: '$19.99' },
        { type: 'artist', title: 'DJ MixMaster', artist: 'Producer', category: 'Hip Hop Specialist', price: '' },
        { type: 'artist', title: 'BeatMaker Pro', artist: 'Producer', category: 'Trap & Hip Hop', price: '' },
        { type: 'artist', title: 'SoulBeats', artist: 'Producer', category: 'R&B & Soul', price: '' },
        { type: 'genre', title: 'Hip Hop', artist: '15 beats available', category: 'Genre', price: '' },
        { type: 'genre', title: 'Trap', artist: '12 beats available', category: 'Genre', price: '' },
        { type: 'genre', title: 'R&B', artist: '8 beats available', category: 'Genre', price: '' },
        { type: 'genre', title: 'Lo-Fi', artist: '6 beats available', category: 'Genre', price: '' },
        { type: 'service', title: 'Custom Beats', artist: 'Request your own genre', category: 'Service', price: 'From $25' },
        { type: 'service', title: 'Beat Request', artist: 'Personalized music creation', category: 'Service', price: 'Quote on request' }
    ];
    
    if (searchForm && searchInput && searchResults) {
        // Search input event listener
        searchInput.addEventListener('input', function() {
            const query = this.value.trim().toLowerCase();
            
            if (query.length === 0) {
                hideSearchResults();
                return;
            }
            
            if (query.length >= 2) {
                performSearch(query, searchData);
            }
        });
        
        // Form submit handler
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const query = searchInput.value.trim();
            
            if (query) {
                showNotification(`Searching for "${query}"...`, 'success');
                searchInput.blur();
                hideSearchResults();
            }
        });
        
        // Hide results when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchForm.contains(e.target)) {
                hideSearchResults();
            }
        });
    }
    
    function performSearch(query, data) {
        const results = data.filter(item => 
            item.title.toLowerCase().includes(query) ||
            item.artist.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query)
        );
        
        displaySearchResults(results, query);
    }
    
    function displaySearchResults(results, query) {
        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-search" style="margin-bottom: 10px; font-size: 2rem; color: #666;"></i>
                    <p>No results found for "${query}"</p>
                    <p style="font-size: 0.8rem; margin-top: 5px;">Try searching for beats, artists, or genres</p>
                </div>
            `;
        } else {
            // Group results by type
            const groupedResults = {
                beats: results.filter(r => r.type === 'beat'),
                artists: results.filter(r => r.type === 'artist'),
                genres: results.filter(r => r.type === 'genre')
            };
            
            let html = '';
            
            // Display beats
            if (groupedResults.beats.length > 0) {
                html += '<div class="search-category">Beats</div>';
                groupedResults.beats.forEach(item => {
                    html += createSearchResultItem(item, 'fa-music');
                });
            }
            
            // Display artists
            if (groupedResults.artists.length > 0) {
                html += '<div class="search-category">Artists</div>';
                groupedResults.artists.forEach(item => {
                    html += createSearchResultItem(item, 'fa-user');
                });
            }
            
            // Display genres
            if (groupedResults.genres.length > 0) {
                html += '<div class="search-category">Genres</div>';
                groupedResults.genres.forEach(item => {
                    html += createSearchResultItem(item, 'fa-tags');
                });
            }
            
            // Display services
            const services = results.filter(r => r.type === 'service');
            if (services.length > 0) {
                html += '<div class="search-category">Services</div>';
                services.forEach(item => {
                    html += createSearchResultItem(item, 'fa-cogs');
                });
            }
            
            searchResults.innerHTML = html;
            
            // Add click handlers to results
            searchResults.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', function() {
                    const title = this.querySelector('h4').textContent;
                    const type = this.dataset.type;
                    
                    searchInput.value = title;
                    hideSearchResults();
                    
                    // Show action based on type
                    if (type === 'beat') {
                        showNotification(`Opening "${title}"...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#buy').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    } else if (type === 'artist') {
                        showNotification(`Viewing ${title}'s profile...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#team').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    } else if (type === 'genre') {
                        showNotification(`Browsing ${title} beats...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#stream').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    } else if (type === 'service') {
                        showNotification(`Opening ${title} section...`, 'success');
                        setTimeout(() => {
                            document.querySelector('#custom-beats').scrollIntoView({ behavior: 'smooth' });
                        }, 1000);
                    }
                });
            });
        }
        
        showSearchResults();
    }
    
    function createSearchResultItem(item, iconClass) {
        return `
            <div class="search-result-item" data-type="${item.type}">
                <div class="search-result-icon">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="search-result-info">
                    <h4>${item.title}</h4>
                    <p>${item.artist}${item.price ? ' • ' + item.price : ''}</p>
                </div>
            </div>
        `;
    }
    
    function showSearchResults() {
        searchResults.classList.add('show');
    }
    
    function hideSearchResults() {
        searchResults.classList.remove('show');
    }
}

// Back to Top Button Functionality
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        // Show/hide button based on scroll position
        window.addEventListener('scroll', function() {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });
        
        // Smooth scroll to top when clicked
        backToTopBtn.addEventListener('click', function() {
            // Add visual feedback
            this.style.transform = 'translateY(-2px) scale(0.95)';
            
            // Scroll to top
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            // Reset button transform
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
            
            // Optional: Show notification
            showNotification('Scrolled to top!', 'success');
        });
        
        // Add keyboard support (Enter and Space)
        backToTopBtn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
        
        // Add focus styles for accessibility
        backToTopBtn.addEventListener('focus', function() {
            this.style.outline = '2px solid #00d4ff';
            this.style.outlineOffset = '2px';
        });
        
        backToTopBtn.addEventListener('blur', function() {
            this.style.outline = 'none';
        });
    }
}

// Navbar Background on Scroll
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    
    if (window.scrollY > 50) {
        navbar.style.background = 'linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95))';
        navbar.style.backdropFilter = 'blur(20px)';
    } else {
        navbar.style.background = 'linear-gradient(135deg, #1a1a2e, #16213e)';
        navbar.style.backdropFilter = 'blur(10px)';
    }
});

// Active Navigation Link
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Keyboard Navigation
document.addEventListener('keydown', function(e) {
    // Close mobile menu with Escape key
    if (e.key === 'Escape') {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger && navMenu) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }
});

// Music Wave Animation Enhancement
function enhanceMusicWave() {
    const waveBars = document.querySelectorAll('.wave-bar');
    
    setInterval(() => {
        waveBars.forEach((bar, index) => {
            const randomHeight = Math.random() * 150 + 50;
            bar.style.height = randomHeight + 'px';
        });
    }, 1500);
}

// Initialize enhanced music wave after DOM load
setTimeout(enhanceMusicWave, 1000);

// Preload Images (if any are added later)
function preloadImages() {
    const imageUrls = [
        // Add any image URLs here when images are added
    ];
    
    imageUrls.forEach(url => {
        const img = new Image();
        img.src = url;
    });
}

// Call preload function
preloadImages();