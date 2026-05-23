// ============================================================
// AquaBreeze Laundry Booking App - Main JavaScript
// ============================================================
// This file handles everything: rendering services, managing the
// cart, validating the booking form, sending emails (or simulating
// them), and some nice scroll-based animations.
// ============================================================

// ---------- Service Data ----------
// Each service has an id (used as a key in the cart), a display name,
// price in rupees, a FontAwesome icon class, and a short description.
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

// ---------- Cart State ----------
// I'm using an object for the cart so I can look up items by their ID easily
// e.g. orderCart['wash-fold'] = 3  means 3 units of Wash & Fold
let orderCart = {};

// EmailJS configuration — empty by default (simulation mode)
let ejsSettings = {
    publicKey: '',
    serviceId: '',
    templateId: ''
};

// ---------- Grab DOM Elements ----------
// These IDs match what's in the HTML file, so don't change them!
const servicesGrid       = document.getElementById('services-grid');
const cartItemsList      = document.getElementById('cart-items-list');
const cartCount          = document.getElementById('cart-count');
const totalAmountDisplay = document.getElementById('total-amount');
const bookingForm        = document.getElementById('booking-form');
const heroCtaBtn         = document.getElementById('hero-cta-btn');
const hamburger          = document.getElementById('hamburger');
const navMenu            = document.getElementById('nav-menu');
const navLinks           = document.querySelectorAll('.nav-link');
const usernameDisplay    = document.getElementById('username-display');

// Settings modal elements
const settingsModal  = document.getElementById('settings-modal');
const openSettingsBtn  = document.getElementById('open-settings-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const ejsPublicKey   = document.getElementById('ejs-public-key');
const ejsServiceId   = document.getElementById('ejs-service-id');
const ejsTemplateId  = document.getElementById('ejs-template-id');
const ejsSaveBtn     = document.getElementById('ejs-save-btn');
const ejsClearBtn    = document.getElementById('ejs-clear-btn');

// Toast notification container
const toastContainer = document.getElementById('toast-container');


// ============================================================
// App Initialization — runs when the page finishes loading
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    console.log('Page loaded, setting up AquaBreeze app...');

    fetchSavedConfig();   // check if user previously saved EmailJS keys
    drawServices();       // render the service cards on screen
    refreshCartUI();      // show empty cart state
    initEvents();         // wire up all buttons and form listeners
    initScrollSpy();      // highlight nav links on scroll
    initNumbersAnimation(); // count-up animation for stats section
});


// ============================================================
// EmailJS Configuration (load / save / clear)
// ============================================================

// Try to load any previously saved EmailJS config from localStorage
function fetchSavedConfig() {
    console.log('Checking localStorage for saved EmailJS settings...');

    const savedData = localStorage.getItem('ejs_config');

    if (savedData) {
        try {
            ejsSettings = JSON.parse(savedData);
            console.log('Found saved config:', ejsSettings);

            // Pre-fill the modal inputs so the user can see what's stored
            ejsPublicKey.value  = ejsSettings.publicKey  || '';
            ejsServiceId.value  = ejsSettings.serviceId  || '';
            ejsTemplateId.value = ejsSettings.templateId || '';

            // If we have a public key, go ahead and initialise the EmailJS SDK
            if (ejsSettings.publicKey) {
                emailjs.init({
                    publicKey: ejsSettings.publicKey,
                });
            }
        } catch (err) {
            console.error('Failed to parse EmailJS settings:', err);
        }
    } else {
        console.log('No saved config found, running in simulation mode');
    }
}

// Save whatever the user typed in the settings modal
function saveModalConfig() {
    ejsSettings = {
        publicKey:  ejsPublicKey.value.trim(),
        serviceId:  ejsServiceId.value.trim(),
        templateId: ejsTemplateId.value.trim()
    };

    localStorage.setItem('ejs_config', JSON.stringify(ejsSettings));
    console.log('EmailJS settings saved:', ejsSettings);

    // If they gave us a public key, init EmailJS right away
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

// Wipe all saved credentials and go back to simulation mode
function clearModalConfig() {
    ejsPublicKey.value  = '';
    ejsServiceId.value  = '';
    ejsTemplateId.value = '';

    ejsSettings = {
        publicKey: '',
        serviceId: '',
        templateId: ''
    };

    localStorage.removeItem('ejs_config');
    console.log('EmailJS config cleared — back to simulation mode');
    showNotification('Credentials Cleared', 'Switched back to Simulation Mode.', 'info');
    hideModal();
}


// ============================================================
// Rendering Services
// ============================================================

// Draw each laundry service as a card inside the services grid
function drawServices() {
    servicesGrid.innerHTML = '';

    laundryServices.forEach(item => {
        // Check how many of this item are already in the cart
        const qtyInCart = orderCart[item.id] || 0;

        // Create the card element
        const card = document.createElement('div');
        card.className = 'service-item-card';
        card.setAttribute('data-id', item.id);

        // Build the quantity controls — only show the +/- counter if qty > 0
        let qtyHTML = '';
        if (qtyInCart > 0) {
            qtyHTML = `
                <div class="qty-counter">
                    <button class="qty-btn dec-btn" onclick="decrementItem('${item.id}')" title="Decrease Quantity">-</button>
                    <span class="qty-val">${qtyInCart}</span>
                    <button class="qty-btn inc-btn" onclick="incrementItem('${item.id}')" title="Increase Quantity">+</button>
                </div>
            `;
        }

        // Figure out the remove button state
        // If nothing in the cart, disable the remove button visually
        let removeDisabled = '';
        if (qtyInCart === 0) {
            removeDisabled = 'disabled style="opacity: 0.4; cursor: not-allowed;"';
        }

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
                ${qtyHTML}
                <div class="action-buttons-wrapper" style="display: flex; gap: 8px;">
                    <button class="btn-remove" onclick="removeItemCompletely('${item.id}')" ${removeDisabled}>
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


// ============================================================
// Cart Operations (add, decrement, remove)
// ============================================================

// Helper to find a service object by its ID
function findService(id) {
    return laundryServices.find(s => s.id === id);
}

// Add one more of this item to the cart
window.incrementItem = function(itemId) {
    if (orderCart[itemId]) {
        // already in cart, just bump the quantity
        orderCart[itemId] += 1;
    } else {
        // first time adding this item
        orderCart[itemId] = 1;
        const service = findService(itemId);
        showNotification('Item Added', `${service.name} added to cart.`, 'success');
    }

    console.log('Adding item to cart:', itemId, 'New quantity:', orderCart[itemId]);
    console.log('Current cart state:', orderCart);

    refreshCartUI();
    drawServices();
};

// Remove one unit of this item from the cart
window.decrementItem = function(itemId) {
    if (orderCart[itemId]) {
        orderCart[itemId] -= 1;

        // If quantity hit zero, remove the key entirely
        if (orderCart[itemId] === 0) {
            delete orderCart[itemId];
            const service = findService(itemId);
            showNotification('Item Removed', `${service.name} removed from cart.`, 'info');
        }

        console.log('Decremented item:', itemId);
        console.log('Current cart state:', orderCart);

        refreshCartUI();
        drawServices();
    }
};

// Remove all units of this item from the cart at once
window.removeItemCompletely = function(itemId) {
    if (orderCart[itemId]) {
        delete orderCart[itemId];
        const service = findService(itemId);
        showNotification('Item Removed', `${service.name} removed from cart.`, 'info');

        console.log('Removed all of item:', itemId);
        console.log('Current cart state:', orderCart);

        refreshCartUI();
        drawServices();
    }
};


// ============================================================
// Cart UI Update
// ============================================================

// Re-draw the cart sidebar — item list, count badge, and total price
function refreshCartUI() {
    cartItemsList.innerHTML = '';
    let totalItemsCount = 0;
    let totalCostAmount = 0.00;

    // Convert cart object to an array of [id, quantity] pairs
    const cartEntries = Object.entries(orderCart);

    // If the cart is empty, show a friendly empty state
    if (cartEntries.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart-state">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Your basket is waiting. Add some services!</p>
            </div>
        `;
    } else {
        // Loop through each cart entry and render a row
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

    // Update the badge and total display
    cartCount.textContent = `${totalItemsCount} item${totalItemsCount !== 1 ? 's' : ''}`;
    totalAmountDisplay.textContent = `₹${totalCostAmount.toFixed(0)}`;

    console.log('Cart total updated: ₹' + totalCostAmount);
}


// ============================================================
// Event Listeners Setup
// ============================================================

function initEvents() {
    // Hero "Book Now" button scrolls smoothly to the services section
    heroCtaBtn.addEventListener('click', () => {
        const bookingSection = document.getElementById('services');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    });

    // Mobile hamburger menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // When a nav link is clicked, close the mobile menu and mark link active
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');

            // Remove 'active' from all links, then add to the clicked one
            navLinks.forEach(n => n.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Settings modal — open, close, save, clear
    openSettingsBtn.addEventListener('click', displayModal);
    closeSettingsBtn.addEventListener('click', hideModal);
    ejsSaveBtn.addEventListener('click', saveModalConfig);
    ejsClearBtn.addEventListener('click', clearModalConfig);

    // Close modal if user clicks the dark overlay background
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            hideModal();
        }
    });

    // Booking form submission
    bookingForm.addEventListener('submit', onSubmitBooking);

    // Clear error styling as the user types in form fields
    const formInputs = bookingForm.querySelectorAll('input');
    formInputs.forEach(input => {
        input.addEventListener('input', () => {
            resetFieldError(input);
        });
    });
}

// Open the settings modal
function displayModal() {
    settingsModal.classList.add('open');
    console.log('Settings modal opened');
}

// Close the settings modal
function hideModal() {
    settingsModal.classList.remove('open');
    console.log('Settings modal closed');
}


// ============================================================
// Form Validation & Submission
// ============================================================

function onSubmitBooking(e) {
    // Stop the form from actually submitting (we handle it with JS)
    e.preventDefault();

    console.log('Form submitted, preparing order...');

    // Grab the form field elements
    const fullname = document.getElementById('fullname');
    const email    = document.getElementById('email');
    const phone    = document.getElementById('phone');

    console.log('Validating form fields...');

    let validationPass = true;

    // --- Name check ---
    console.log('Name check:', fullname.value ? 'OK' : 'EMPTY');
    if (!fullname.value.trim()) {
        markFieldError(fullname, 'Full name is required.');
        validationPass = false;
    } else {
        resetFieldError(fullname);
    }

    // --- Email check ---
    // simple email regex - checks for something@something.something pattern
    const mailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    console.log('Email check:', email.value ? 'OK' : 'EMPTY');
    if (!email.value.trim()) {
        markFieldError(email, 'Email address is required.');
        validationPass = false;
    } else if (!mailRegex.test(email.value.trim())) {
        markFieldError(email, 'Please enter a valid email address.');
        validationPass = false;
    } else {
        resetFieldError(email);
    }

    // --- Phone check ---
    // Indian phone numbers start with 6-9 and have 10 digits
    const phoneRegex = /^(?:\+91|0)?[6-9]\d{9}$/;
    console.log('Phone check:', phone.value ? 'OK' : 'EMPTY');
    if (!phone.value.trim()) {
        markFieldError(phone, 'Phone number is required.');
        validationPass = false;
    } else if (!phoneRegex.test(phone.value.replace(/[\s-]/g, ''))) {
        markFieldError(phone, 'Please enter a valid 10-digit Indian phone number.');
        validationPass = false;
    } else {
        resetFieldError(phone);
    }

    // --- Cart check ---
    const cartItems = Object.entries(orderCart);
    if (cartItems.length === 0) {
        showNotification('Empty Cart', 'Please add at least one laundry service before booking.', 'error');
        return;
    }

    // If any field failed validation, stop here
    if (!validationPass) {
        showNotification('Validation Error', 'Please check the contact details form.', 'error');
        return;
    }

    // --- Build the order summary text ---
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

    // Get the current date/time in Indian Standard Time
    const localTimeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    // This object gets sent to EmailJS as the template parameters
    const templateParameters = {
        to_name:        fullname.value.trim(),
        to_email:       email.value.trim(),
        customer_phone: phone.value.trim(),
        order_details:  orderTextPayload,
        total_amount:   `₹${finalBillSum.toFixed(0)}`,
        order_date:     localTimeStr
    };

    console.log('Order payload:', templateParameters);

    // --- Disable the submit button while processing ---
    const submitBtn     = document.getElementById('book-submit-btn');
    const submitBtnText = submitBtn.querySelector('span');
    const submitBtnIcon = submitBtn.querySelector('i');

    submitBtn.disabled = true;
    submitBtnText.textContent = 'Processing...';
    submitBtnIcon.className = 'fa-solid fa-spinner fa-spin';

    // --- Send via EmailJS or simulate ---
    if (ejsSettings.publicKey && ejsSettings.serviceId && ejsSettings.templateId) {
        // All three keys are configured, so we can actually send an email
        console.log('Sending email via EmailJS...');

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
        // showing a fake success popup since EmailJS isn't configured
        console.log('Running in simulation mode - no EmailJS keys configured');

        setTimeout(() => {
            console.log('--- EmailJS Simulation Mode ---');
            console.log('Template Params Sent:', templateParameters);

            displaySimSuccessModal(templateParameters);

            clearFormAndCart();
            restoreSubmitBtn(submitBtn, submitBtnText, submitBtnIcon);
        }, 1500);
    }
}

// Put the submit button back to its normal state
function restoreSubmitBtn(btn, textSpan, iconSpan) {
    btn.disabled = false;
    textSpan.textContent = 'Place Booking';
    iconSpan.className = 'fa-solid fa-circle-check';
}

// Reset the form fields and empty the cart
function clearFormAndCart() {
    bookingForm.reset();
    orderCart = {};
    refreshCartUI();
    drawServices();
    console.log('Form and cart cleared');
}


// ============================================================
// Simulation Success Modal
// ============================================================

// This pops up a nice modal showing the order details when we're
// running without real EmailJS credentials (demo/simulation mode)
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
    console.log('Simulation success modal shown');
}


// ============================================================
// Form Field Error Helpers
// ============================================================

// Add an error class and message to a form field's parent group
function markFieldError(input, msg) {
    const group = input.closest('.form-group');
    group.classList.add('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = msg;
}

// Remove the error state from a form field
function resetFieldError(input) {
    const group = input.closest('.form-group');
    group.classList.remove('error');
    const errorSpan = group.querySelector('.error-msg');
    errorSpan.textContent = '';
}


// ============================================================
// Toast Notifications
// ============================================================

// Show a little toast popup in the corner (success, error, or info)
function showNotification(title, message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Pick the right icon based on the notification type
    let iconClass = 'fa-info-circle';
    if (type === 'success') {
        iconClass = 'fa-circle-check';
    }
    if (type === 'error') {
        iconClass = 'fa-circle-exclamation';
    }

    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;

    toastContainer.appendChild(toast);

    // Auto-dismiss after 4 seconds with a fade-out animation
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        // Wait for the fade animation to finish, then remove the element
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}


// ============================================================
// Scroll Spy — highlights the active nav link as user scrolls
// ============================================================

function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');

    // IntersectionObserver watches when sections scroll into view
    const settings = {
        threshold: 0.3,
        rootMargin: "-20% 0px -50% 0px"
    };

    // Keep track of the last active section so we only log when it changes
    let lastActiveSection = '';

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');

                // Only log when the active section actually changes
                if (sectionId !== lastActiveSection) {
                    console.log('Active section:', sectionId);
                    lastActiveSection = sectionId;
                }

                // Update the nav links — remove active from all, add to matching one
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, settings);

    // Start observing all sections
    sections.forEach(sec => {
        observer.observe(sec);
    });
}


// ============================================================
// Number Count-Up Animation for the Achievements Section
// ============================================================

function initNumbersAnimation() {
    const statsSection = document.querySelector('.achievements-section');
    const statsNumbers = document.querySelectorAll('.stat-number');
    let animated = false; // make sure we only animate once

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                console.log('Stats section in view — starting number animation');

                // For each stat number, count up from 0 to the target value
                statsNumbers.forEach(stat => {
                    const target = parseInt(stat.getAttribute('data-target'), 10);
                    const duration = 1500; // animation lasts 1.5 seconds
                    // Calculate how often to increment (at least every 10ms)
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

    // Only observe if the section actually exists on the page
    if (statsSection) {
        observer.observe(statsSection);
    }
}
