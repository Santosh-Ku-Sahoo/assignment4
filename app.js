// ==========================================================================
// Services Data Definition
// ==========================================================================
const LAUNDRY_SERVICES = [
    {
        id: 'wash-fold',
        name: 'Wash & Fold',
        price: 99.00,
        icon: 'fa-shirt',
        desc: 'Standard machine wash and tumble dry, neatly folded.'
    },
    {
        id: 'dry-cleaning',
        name: 'Dry Cleaning',
        price: 249.00,
        icon: 'fa-user-tie',
        desc: 'Eco-friendly chemical cleaning for delicate, structured garments.'
    },
    {
        id: 'steam-ironing',
        name: 'Steam Ironing',
        price: 49.00,
        icon: 'fa-temperature-high',
        desc: 'Wrinkle-free crisp steam pressing for shirts, trousers, and dresses.'
    },
    {
        id: 'bedding-wash',
        name: 'Duvet & Bedding Wash',
        price: 349.00,
        icon: 'fa-bed',
        desc: 'Deep sanitation wash for heavy comforters, sheets, and pillows.'
    },
    {
        id: 'express-wash',
        name: 'Express Clean & Dry',
        price: 199.00,
        icon: 'fa-bolt',
        desc: 'High-speed priority wash and dry ready in under 4 hours.'
    }
];

// ==========================================================================
// Application State
// ==========================================================================
let cart = {}; // Format: { [serviceId]: quantity }
let emailjsConfig = {
    publicKey: '',
    serviceId: '',
    templateId: ''
};

// ==========================================================================
// DOM Elements
// ==========================================================================
const servicesGrid = document.getElementById('services-grid');
const cartItemsList = document.getElementById('cart-items-list');
const cartCount = document.getElementById('cart-count');
const totalAmountDisplay = document.getElementById('total-amount');
const bookingForm = document.getElementById('booking-form');
const heroCtaBtn = document.getElementById('hero-cta-btn');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const usernameDisplay = document.getElementById('username-display');

// Settings Modal Elements
const settingsModal = document.getElementById('settings-modal');
const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const ejsPublicKey = document.getElementById('ejs-public-key');
const ejsServiceId = document.getElementById('ejs-service-id');
const ejsTemplateId = document.getElementById('ejs-template-id');
const ejsSaveBtn = document.getElementById('ejs-save-btn');
const ejsClearBtn = document.getElementById('ejs-clear-btn');

// Toast Container
const toastContainer = document.getElementById('toast-container');

// ==========================================================================
// Initialization
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    renderServices();
    updateCartUI();
    setupEventListeners();
    setupIntersectionObserver();
    setupStatsAnimation();
});

// ==========================================================================
// Load & Save Configuration Settings (EmailJS)
// ==========================================================================
function loadSettings() {
    const savedConfig = localStorage.getItem('ejs_config');
    if (savedConfig) {
        try {
            emailjsConfig = JSON.parse(savedConfig);
            ejsPublicKey.value = emailjsConfig.publicKey || '';
            ejsServiceId.value = emailjsConfig.serviceId || '';
            ejsTemplateId.value = emailjsConfig.templateId || '';
            
            // Initialize EmailJS SDK if public key exists
            if (emailjsConfig.publicKey) {
                emailjs.init({
                    publicKey: emailjsConfig.publicKey,
                });
            }
        } catch (e) {
            console.error('Error parsing saved EmailJS config:', e);
        }
    }
}

function saveSettings() {
    emailjsConfig = {
        publicKey: ejsPublicKey.value.trim(),
        serviceId: ejsServiceId.value.trim(),
        templateId: ejsTemplateId.value.trim()
    };
    
    localStorage.setItem('ejs_config', JSON.stringify(emailjsConfig));
    
    if (emailjsConfig.publicKey) {
        emailjs.init({
            publicKey: emailjsConfig.publicKey,
        });
        showToast('Settings Saved', 'EmailJS has been successfully configured!', 'success');
    } else {
        showToast('Settings Saved', 'Simulation Mode is active.', 'info');
    }
    
    closeModal();
}

function clearSettings() {
    ejsPublicKey.value = '';
    ejsServiceId.value = '';
    ejsTemplateId.value = '';
    
    emailjsConfig = {
        publicKey: '',
        serviceId: '',
        templateId: ''
    };
    
    localStorage.removeItem('ejs_config');
    showToast('Credentials Cleared', 'Switched back to Simulation Mode.', 'info');
    closeModal();
}

// ==========================================================================
// Rendering Services List (Left Div)
// ==========================================================================
function renderServices() {
    servicesGrid.innerHTML = '';
    
    LAUNDRY_SERVICES.forEach(service => {
        const qtyInCart = cart[service.id] || 0;
        
        const card = document.createElement('div');
        card.className = 'service-item-card';
        card.setAttribute('data-id', service.id);
        
        card.innerHTML = `
            <div class="service-meta">
                <div class="service-icon-box">
                    <i class="fa-solid ${service.icon}"></i>
                </div>
                <div class="service-info">
                    <h4>${service.name}</h4>
                    <span class="service-price">₹${service.price.toFixed(0)}</span>
                </div>
            </div>
            <div class="service-controls">
                ${qtyInCart > 0 ? `
                    <div class="qty-counter">
                        <button class="qty-btn dec-btn" onclick="decrementItem('${service.id}')" title="Decrease Quantity">-</button>
                        <span class="qty-val">${qtyInCart}</span>
                        <button class="qty-btn inc-btn" onclick="incrementItem('${service.id}')" title="Increase Quantity">+</button>
                    </div>
                ` : ''}
                
                <div class="action-buttons-wrapper" style="display: flex; gap: 8px;">
                    <button class="btn-remove" onclick="removeItemCompletely('${service.id}')" ${qtyInCart === 0 ? 'disabled style="opacity: 0.4; cursor: not-allowed;"' : ''}>
                        Remove Now
                    </button>
                    <button class="btn-add" onclick="incrementItem('${service.id}')">
                        Add Items
                    </button>
                </div>
            </div>
        `;
        
        servicesGrid.appendChild(card);
    });
}

// ==========================================================================
// Cart Operations
// ==========================================================================
window.incrementItem = function(serviceId) {
    if (cart[serviceId]) {
        cart[serviceId] += 1;
    } else {
        cart[serviceId] = 1;
        showToast('Item Added', `${getServiceById(serviceId).name} added to cart.`, 'success');
    }
    updateCartUI();
    renderServices();
};

window.decrementItem = function(serviceId) {
    if (cart[serviceId]) {
        cart[serviceId] -= 1;
        if (cart[serviceId] === 0) {
            delete cart[serviceId];
            showToast('Item Removed', `${getServiceById(serviceId).name} removed from cart.`, 'info');
        }
        updateCartUI();
        renderServices();
    }
};

window.removeItemCompletely = function(serviceId) {
    if (cart[serviceId]) {
        delete cart[serviceId];
        showToast('Item Removed', `${getServiceById(serviceId).name} removed from cart.`, 'info');
        updateCartUI();
        renderServices();
    }
};

function getServiceById(id) {
    return LAUNDRY_SERVICES.find(s => s.id === id);
}

// ==========================================================================
// Updating Cart UI (Right Div Summary)
// ==========================================================================
function updateCartUI() {
    cartItemsList.innerHTML = '';
    let totalItems = 0;
    let totalPrice = 0.00;
    
    const cartEntries = Object.entries(cart);
    
    if (cartEntries.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart-state">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Your cart is empty. Add services from the list.</p>
            </div>
        `;
    } else {
        cartEntries.forEach(([id, quantity]) => {
            const service = getServiceById(id);
            if (service) {
                totalItems += quantity;
                const cost = service.price * quantity;
                totalPrice += cost;
                
                const itemRow = document.createElement('div');
                itemRow.className = 'cart-list-item';
                itemRow.innerHTML = `
                    <div>
                        <div class="cart-item-name">${service.name}</div>
                        <div class="cart-item-qty-label">Qty: ${quantity} &times; ₹${service.price.toFixed(0)}</div>
                    </div>
                    <div class="cart-item-price-calc">₹${cost.toFixed(0)}</div>
                `;
                cartItemsList.appendChild(itemRow);
            }
        });
    }
    
    // Update Badge & Total Price
    cartCount.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
    totalAmountDisplay.textContent = `₹${totalPrice.toFixed(0)}`;
}

// ==========================================================================
// Event Listeners Setup
// ==========================================================================
function setupEventListeners() {
    // Scroll CTA Button in Hero
    heroCtaBtn.addEventListener('click', () => {
        const bookingSection = document.getElementById('services');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Hamburger Menu Settings
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close Mobile Menu on Link Click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            
            // Set active class visually
            navLinks.forEach(n => n.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Modal Event Listeners
    openSettingsBtn.addEventListener('click', openModal);
    closeSettingsBtn.addEventListener('click', closeModal);
    ejsSaveBtn.addEventListener('click', saveSettings);
    ejsClearBtn.addEventListener('click', clearSettings);
    
    // Close modal on clicking overlay
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            closeModal();
        }
    });

    // Form Submit Hook
    bookingForm.addEventListener('submit', handleFormSubmit);
    
    // Quick Form Field Input Event to Clear Errors
    const formInputs = bookingForm.querySelectorAll('input');
    formInputs.forEach(input => {
        input.addEventListener('input', () => {
            clearFieldError(input);
        });
    });
}

// ==========================================================================
// Modal Operations
// ==========================================================================
function openModal() {
    settingsModal.classList.add('open');
}

function closeModal() {
    settingsModal.classList.remove('open');
}

// ==========================================================================
// Form Submission & EmailJS logic
// ==========================================================================
function handleFormSubmit(e) {
    e.preventDefault();
    
    // 1. Validate Form Fields
    const fullname = document.getElementById('fullname');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    
    let isValid = true;
    
    if (!fullname.value.trim()) {
        showFieldError(fullname, 'Full name is required.');
        isValid = false;
    } else {
        clearFieldError(fullname);
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
        showFieldError(email, 'Email address is required.');
        isValid = false;
    } else if (!emailRegex.test(email.value.trim())) {
        showFieldError(email, 'Please enter a valid email address.');
        isValid = false;
    } else {
        clearFieldError(email);
    }
    
    const phoneRegex = /^(?:\+91|0)?[6-9]\d{9}$/;
    if (!phone.value.trim()) {
        showFieldError(phone, 'Phone number is required.');
        isValid = false;
    } else if (!phoneRegex.test(phone.value.replace(/[\s-]/g, ''))) {
        showFieldError(phone, 'Please enter a valid 10-digit Indian phone number.');
        isValid = false;
    } else {
        clearFieldError(phone);
    }
    
    // 2. Validate Cart state
    const cartEntries = Object.entries(cart);
    if (cartEntries.length === 0) {
        showToast('Empty Cart', 'Please add at least one laundry service before booking.', 'error');
        return;
    }
    
    if (!isValid) {
        showToast('Validation Error', 'Please check the contact details form.', 'error');
        return;
    }
    
    // 3. Compile Order Data
    let orderDetailsText = '';
    let totalCost = 0.00;
    
    cartEntries.forEach(([id, quantity]) => {
        const service = getServiceById(id);
        if (service) {
            const cost = service.price * quantity;
            totalCost += cost;
            orderDetailsText += `${service.name} (Qty: ${quantity}) - ₹${cost.toFixed(0)}\n`;
        }
    });
    
    const orderDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    
    // Template parameters matching EmailJS expectations
    const templateParams = {
        to_name: fullname.value.trim(),
        to_email: email.value.trim(),
        customer_phone: phone.value.trim(),
        order_details: orderDetailsText,
        total_amount: `₹${totalCost.toFixed(0)}`,
        order_date: orderDate
    };
    
    // Toggle loading button state
    const submitBtn = document.getElementById('book-submit-btn');
    const submitBtnText = submitBtn.querySelector('span');
    const submitBtnIcon = submitBtn.querySelector('i');
    
    submitBtn.disabled = true;
    submitBtnText.textContent = 'Processing...';
    submitBtnIcon.className = 'fa-solid fa-spinner fa-spin';
    
    // 4. Send Confirmation Email
    if (emailjsConfig.publicKey && emailjsConfig.serviceId && emailjsConfig.templateId) {
        // Send via actual EmailJS SDK
        emailjs.send(emailjsConfig.serviceId, emailjsConfig.templateId, templateParams)
            .then(() => {
                showToast('Booking Successful!', `Confirmation sent to ${email.value.trim()}`, 'success');
                resetFormAndCart();
            })
            .catch((error) => {
                console.error('EmailJS Error:', error);
                showToast('Email Error', 'Failed to send confirmation. Order placed anyway.', 'error');
                resetFormAndCart(); // Reset anyway since booking succeeded locally
            })
            .finally(() => {
                resetSubmitBtnState(submitBtn, submitBtnText, submitBtnIcon);
            });
    } else {
        // Simulation Mode
        setTimeout(() => {
            console.log('--- EmailJS Simulation Mode ---');
            console.log('Template Params Sent:', templateParams);
            
            // Show a custom modal or detailed toast illustrating what template values were sent
            showSimulationSuccessModal(templateParams);
            
            resetFormAndCart();
            resetSubmitBtnState(submitBtn, submitBtnText, submitBtnIcon);
        }, 1500);
    }
}

function resetSubmitBtnState(btn, textSpan, iconSpan) {
    btn.disabled = false;
    textSpan.textContent = 'Book Now';
    iconSpan.className = 'fa-solid fa-circle-check';
}

function resetFormAndCart() {
    bookingForm.reset();
    cart = {};
    updateCartUI();
    renderServices();
}

function showSimulationSuccessModal(params) {
    // Create a beautiful modal showing order confirmation simulation details
    const simModal = document.createElement('div');
    simModal.className = 'modal-overlay open';
    simModal.innerHTML = `
        <div class="modal-card" style="border-top: 5px solid var(--success);">
            <div class="modal-header">
                <h3><i class="fa-solid fa-circle-check" style="color: var(--success);"></i> Booking Placed! (Demo Mode)</h3>
                <button class="close-modal-btn" onclick="this.closest('.modal-overlay').remove()">&times;</button>
            </div>
            <div class="modal-body" style="gap: 14px;">
                <p style="font-weight: 600; font-size: 1rem; color: var(--neutral-900);">
                    Congratulations, ${params.to_name}! Your appointment is booked.
                </p>
                <p style="font-size: 0.85rem; color: var(--neutral-600);">
                    Since EmailJS keys are not configured, we simulated the transaction. Below are the order parameters sent to the EmailJS payload:
                </p>
                
                <div style="background-color: var(--neutral-100); padding: 14px; border-radius: var(--radius-md); font-family: monospace; font-size: 0.75rem; border: 1px solid var(--neutral-200); white-space: pre-wrap; overflow-x: auto;">
<strong>Customer Email:</strong> ${params.to_email}
<strong>Phone:</strong> ${params.customer_phone}
<strong>Date:</strong> ${params.order_date}

<strong>Order Details:</strong>
${params.order_details}
<strong>Total Amount:</strong> ${params.total_amount}
                </div>
                
                <div class="info-alert" style="margin-top: 8px;">
                    <i class="fa-solid fa-gears"></i>
                    <div>
                        To trigger real email notifications to your inbox, click the cog icon (<i class="fa-solid fa-cog"></i>) in the navigation bar and configure your EmailJS credentials.
                    </div>
                </div>
                
                <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()" style="margin-top: 10px;">
                    Close Window
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(simModal);
}

// ==========================================================================
// Input Error Styling Functions
// ==========================================================================
function showFieldError(input, message) {
    const group = input.closest('.form-group');
    group.classList.add('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = message;
}

function clearFieldError(input) {
    const group = input.closest('.form-group');
    group.classList.remove('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = '';
}

// ==========================================================================
// Toast Notifications System
// ==========================================================================
function showToast(title, message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove toast after 4s
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// ==========================================================================
// Intersection Observer for Active Nav State
// ==========================================================================
function setupIntersectionObserver() {
    const sections = document.querySelectorAll('section[id]');
    
    const options = {
        threshold: 0.3,
        rootMargin: "-20% 0px -50% 0px"
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, options);
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

// ==========================================================================
// Achievements Stats Count-Up Animation
// ==========================================================================
function setupStatsAnimation() {
    const statsSection = document.querySelector('.achievements-section');
    const statsNumbers = document.querySelectorAll('.stat-number');
    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                statsNumbers.forEach(stat => {
                    const target = parseInt(stat.getAttribute('data-target'), 10);
                    const duration = 1500; // ms
                    const stepTime = Math.max(Math.floor(duration / target), 10);
                    let current = 0;
                    
                    const timer = setInterval(() => {
                        current += 1;
                        if (current >= target) {
                            stat.textContent = target + '+';
                            clearInterval(timer);
                        } else {
                            stat.textContent = current + '+';
                        }
                    }, stepTime);
                });
            }
        });
    }, { threshold: 0.2 });

    if (statsSection) {
        observer.observe(statsSection);
    }
}
