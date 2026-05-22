// Services data list
const laundryServices = [
    {
        id: 'wash-fold',
        name: 'Wash & Fold',
        price: 99.00,
        icon: 'fa-shirt',
        desc: 'Regular machine wash and drying. Neatly folded.'
    },
    {
        id: 'dry-cleaning',
        name: 'Dry Cleaning',
        price: 249.00,
        icon: 'fa-user-tie',
        desc: 'Professional chemical clean for delicate fabrics.'
    },
    {
        id: 'steam-ironing',
        name: 'Steam Ironing',
        price: 49.00,
        icon: 'fa-temperature-high',
        desc: 'Wrinkle-free pressing with high-quality steam irons.'
    },
    {
        id: 'bedding-wash',
        name: 'Duvet & Bedding Wash',
        price: 349.00,
        icon: 'fa-bed',
        desc: 'Deep clean wash for heavy bedsheets, blankets, and pillows.'
    },
    {
        id: 'express-wash',
        name: 'Express Clean & Dry',
        price: 199.00,
        icon: 'fa-bolt',
        desc: 'Fast wash and dry service, completed in under 4 hours.'
    }
];

// Keep track of cart items and EmailJS options
let orderCart = {};
let ejsSettings = {
    publicKey: '',
    serviceId: '',
    templateId: ''
};

// DOM elements for page interaction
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

// Elements for config modal
const settingsModal = document.getElementById('settings-modal');
const openSettingsBtn = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const ejsPublicKey = document.getElementById('ejs-public-key');
const ejsServiceId = document.getElementById('ejs-service-id');
const ejsTemplateId = document.getElementById('ejs-template-id');
const ejsSaveBtn = document.getElementById('ejs-save-btn');
const ejsClearBtn = document.getElementById('ejs-clear-btn');

// Notifications
const toastContainer = document.getElementById('toast-container');

// Startup initialization
window.addEventListener('DOMContentLoaded', () => {
    fetchSavedConfig();
    drawServices();
    refreshCartUI();
    initEvents();
    initScrollSpy();
    initNumbersAnimation();
});

// Load settings from local storage
function fetchSavedConfig() {
    const savedData = localStorage.getItem('ejs_config');
    if (savedData) {
        try {
            ejsSettings = JSON.parse(savedData);
            ejsPublicKey.value = ejsSettings.publicKey || '';
            ejsServiceId.value = ejsSettings.serviceId || '';
            ejsTemplateId.value = ejsSettings.templateId || '';
            
            if (ejsSettings.publicKey) {
                emailjs.init({
                    publicKey: ejsSettings.publicKey,
                });
            }
        } catch (err) {
            console.error('Failed to parse EmailJS settings:', err);
        }
    }
}

// Save modal settings to storage
function saveModalConfig() {
    ejsSettings = {
        publicKey: ejsPublicKey.value.trim(),
        serviceId: ejsServiceId.value.trim(),
        templateId: ejsTemplateId.value.trim()
    };
    
    localStorage.setItem('ejs_config', JSON.stringify(ejsSettings));
    
    if (ejsSettings.publicKey) {
        emailjs.init({
            publicKey: ejsSettings.publicKey,
        });
        showNotification('Settings Saved', 'EmailJS has been successfully configured!', 'success');
    } else {
        showNotification('Settings Saved', 'Simulation Mode is active.', 'info');
    }
    
    hideModal();
}

// Reset configuration settings
function clearModalConfig() {
    ejsPublicKey.value = '';
    ejsServiceId.value = '';
    ejsTemplateId.value = '';
    
    ejsSettings = {
        publicKey: '',
        serviceId: '',
        templateId: ''
    };
    
    localStorage.removeItem('ejs_config');
    showNotification('Credentials Cleared', 'Switched back to Simulation Mode.', 'info');
    hideModal();
}

// Draw the list of laundry services on the page
function drawServices() {
    servicesGrid.innerHTML = '';
    
    laundryServices.forEach(item => {
        const qtyInCart = orderCart[item.id] || 0;
        const card = document.createElement('div');
        card.className = 'service-item-card';
        card.setAttribute('data-id', item.id);
        
        card.innerHTML = `
            <div class="service-meta">
                <div class="service-icon-box">
                    <i class="fa-solid ${item.icon}"></i>
                </div>
                <div class="service-info">
                    <h4>${item.name}</h4>
                    <span class="service-price">₹${item.price.toFixed(0)}</span>
                </div>
            </div>
            <div class="service-controls">
                ${qtyInCart > 0 ? `
                    <div class="qty-counter">
                        <button class="qty-btn dec-btn" onclick="decrementItem('${item.id}')" title="Decrease Quantity">-</button>
                        <span class="qty-val">${qtyInCart}</span>
                        <button class="qty-btn inc-btn" onclick="incrementItem('${item.id}')" title="Increase Quantity">+</button>
                    </div>
                ` : ''}
                
                <div class="action-buttons-wrapper" style="display: flex; gap: 8px;">
                    <button class="btn-remove" onclick="removeItemCompletely('${item.id}')" ${qtyInCart === 0 ? 'disabled style="opacity: 0.4; cursor: not-allowed;"' : ''}>
                        Remove Now
                    </button>
                    <button class="btn-add" onclick="incrementItem('${item.id}')">
                        Add Items
                    </button>
                </div>
            </div>
        `;
        
        servicesGrid.appendChild(card);
    });
}

// Cart operational functions
window.incrementItem = function(itemId) {
    if (orderCart[itemId]) {
        orderCart[itemId] += 1;
    } else {
        orderCart[itemId] = 1;
        const service = findService(itemId);
        showNotification('Item Added', `${service.name} added to cart.`, 'success');
    }
    refreshCartUI();
    drawServices();
};

window.decrementItem = function(itemId) {
    if (orderCart[itemId]) {
        orderCart[itemId] -= 1;
        if (orderCart[itemId] === 0) {
            delete orderCart[itemId];
            const service = findService(itemId);
            showNotification('Item Removed', `${service.name} removed from cart.`, 'info');
        }
        refreshCartUI();
        drawServices();
    }
};

window.removeItemCompletely = function(itemId) {
    if (orderCart[itemId]) {
        delete orderCart[itemId];
        const service = findService(itemId);
        showNotification('Item Removed', `${service.name} removed from cart.`, 'info');
        refreshCartUI();
        drawServices();
    }
};

function findService(id) {
    return laundryServices.find(s => s.id === id);
}

// Refresh the cart UI display elements
function refreshCartUI() {
    cartItemsList.innerHTML = '';
    let totalItemsCount = 0;
    let totalCostAmount = 0.00;
    
    const cartEntries = Object.entries(orderCart);
    
    if (cartEntries.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart-state">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Your basket is waiting. Add some services!</p>
            </div>
        `;
    } else {
        cartEntries.forEach(([id, quantity]) => {
            const service = findService(id);
            if (service) {
                totalItemsCount += quantity;
                const cost = service.price * quantity;
                totalCostAmount += cost;
                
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
    
    cartCount.textContent = `${totalItemsCount} item${totalItemsCount !== 1 ? 's' : ''}`;
    totalAmountDisplay.textContent = `₹${totalCostAmount.toFixed(0)}`;
}

// Attach listeners to DOM elements
function initEvents() {
    // Scroll CTA Button in Hero
    heroCtaBtn.addEventListener('click', () => {
        const bookingSection = document.getElementById('services');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Responsive Navbar Menu Toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            
            navLinks.forEach(n => n.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Modal buttons actions
    openSettingsBtn.addEventListener('click', displayModal);
    closeSettingsBtn.addEventListener('click', hideModal);
    ejsSaveBtn.addEventListener('click', saveModalConfig);
    ejsClearBtn.addEventListener('click', clearModalConfig);
    
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            hideModal();
        }
    });

    bookingForm.addEventListener('submit', onSubmitBooking);
    
    const formInputs = bookingForm.querySelectorAll('input');
    formInputs.forEach(input => {
        input.addEventListener('input', () => {
            resetFieldError(input);
        });
    });
}

function displayModal() {
    settingsModal.classList.add('open');
}

function hideModal() {
    settingsModal.classList.remove('open');
}

// Handle details submission & EmailJS integrations
function onSubmitBooking(e) {
    e.preventDefault();
    
    const fullname = document.getElementById('fullname');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    
    let validationPass = true;
    
    if (!fullname.value.trim()) {
        markFieldError(fullname, 'Full name is required.');
        validationPass = false;
    } else {
        resetFieldError(fullname);
    }
    
    const mailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
        markFieldError(email, 'Email address is required.');
        validationPass = false;
    } else if (!mailRegex.test(email.value.trim())) {
        markFieldError(email, 'Please enter a valid email address.');
        validationPass = false;
    } else {
        resetFieldError(email);
    }
    
    const phoneRegex = /^(?:\+91|0)?[6-9]\d{9}$/;
    if (!phone.value.trim()) {
        markFieldError(phone, 'Phone number is required.');
        validationPass = false;
    } else if (!phoneRegex.test(phone.value.replace(/[\s-]/g, ''))) {
        markFieldError(phone, 'Please enter a valid 10-digit Indian phone number.');
        validationPass = false;
    } else {
        resetFieldError(phone);
    }
    
    const cartItems = Object.entries(orderCart);
    if (cartItems.length === 0) {
        showNotification('Empty Cart', 'Please add at least one laundry service before booking.', 'error');
        return;
    }
    
    if (!validationPass) {
        showNotification('Validation Error', 'Please check the contact details form.', 'error');
        return;
    }
    
    let orderTextPayload = '';
    let finalBillSum = 0.00;
    
    cartItems.forEach(([id, quantity]) => {
        const service = findService(id);
        if (service) {
            const cost = service.price * quantity;
            finalBillSum += cost;
            orderTextPayload += `${service.name} (Qty: ${quantity}) - ₹${cost.toFixed(0)}\n`;
        }
    });
    
    const localTimeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    
    const templateParameters = {
        to_name: fullname.value.trim(),
        to_email: email.value.trim(),
        customer_phone: phone.value.trim(),
        order_details: orderTextPayload,
        total_amount: `₹${finalBillSum.toFixed(0)}`,
        order_date: localTimeStr
    };
    
    const submitBtn = document.getElementById('book-submit-btn');
    const submitBtnText = submitBtn.querySelector('span');
    const submitBtnIcon = submitBtn.querySelector('i');
    
    submitBtn.disabled = true;
    submitBtnText.textContent = 'Processing...';
    submitBtnIcon.className = 'fa-solid fa-spinner fa-spin';
    
    if (ejsSettings.publicKey && ejsSettings.serviceId && ejsSettings.templateId) {
        emailjs.send(ejsSettings.serviceId, ejsSettings.templateId, templateParameters)
            .then(() => {
                showNotification('Booking Successful!', `Confirmation sent to ${email.value.trim()}`, 'success');
                clearFormAndCart();
            })
            .catch((err) => {
                console.error('EmailJS service failed:', err);
                showNotification('Email Error', 'Failed to send confirmation. Order placed anyway.', 'error');
                clearFormAndCart();
            })
            .finally(() => {
                restoreSubmitBtn(submitBtn, submitBtnText, submitBtnIcon);
            });
    } else {
        setTimeout(() => {
            console.log('--- EmailJS Simulation Mode ---');
            console.log('Template Params Sent:', templateParameters);
            
            displaySimSuccessModal(templateParameters);
            
            clearFormAndCart();
            restoreSubmitBtn(submitBtn, submitBtnText, submitBtnIcon);
        }, 1500);
    }
}

function restoreSubmitBtn(btn, textSpan, iconSpan) {
    btn.disabled = false;
    textSpan.textContent = 'Place Booking';
    iconSpan.className = 'fa-solid fa-circle-check';
}

function clearFormAndCart() {
    bookingForm.reset();
    orderCart = {};
    refreshCartUI();
    drawServices();
}

function displaySimSuccessModal(params) {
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

// Error state styling
function markFieldError(input, msg) {
    const group = input.closest('.form-group');
    group.classList.add('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = msg;
}

function resetFieldError(input) {
    const group = input.closest('.form-group');
    group.classList.remove('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = '';
}

// Display dynamic toast notification alerts
function showNotification(title, message, type = 'info') {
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
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Spy on scroll state to highlight active menu item
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    
    const settings = {
        threshold: 0.3,
        rootMargin: "-20% 0px -50% 0px"
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, settings);
    
    sections.forEach(sec => {
        observer.observe(sec);
    });
}

// Animate achievements numbers when scrolled into view
function initNumbersAnimation() {
    const statsSection = document.querySelector('.achievements-section');
    const statsNumbers = document.querySelectorAll('.stat-number');
    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                statsNumbers.forEach(stat => {
                    const target = parseInt(stat.getAttribute('data-target'), 10);
                    const duration = 1500;
                    const stepTime = Math.max(Math.floor(duration / target), 10);
                    let val = 0;
                    
                    const counterTimer = setInterval(() => {
                        val += 1;
                        if (val >= target) {
                            stat.textContent = target + '+';
                            clearInterval(counterTimer);
                        } else {
                            stat.textContent = val + '+';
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
