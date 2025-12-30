// Main JavaScript for Vehículos de Embargo Site

document.addEventListener('DOMContentLoaded', function() {
    // Form Validation and Submission Handling
    initFormHandlers();
    
    // FAQ Accordion Enhancement
    enhanceAccordions();
    
    // Phone Button Enhancement
    enhancePhoneButtons();
    
    // Smooth Scrolling for Anchor Links
    initSmoothScrolling();
    
    // Form Data Persistence (optional)
    initFormPersistence();
});

// ========== FORM HANDLING FUNCTIONS ==========

function initFormHandlers() {
    // Evaluation Form Handler
    const evalForm = document.querySelector('form[action="send_eval.php"]');
    if (evalForm) {
        evalForm.addEventListener('submit', handleEvaluationForm);
    }
    
    // Callback Form Handler
    const callbackForm = document.querySelector('.callback-section form');
    if (callbackForm) {
        callbackForm.addEventListener('submit', handleCallbackForm);
    }
    
    // Contact Form Handler
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    // Privacy Policy Checkbox Handler
    const privacyCheckboxes = document.querySelectorAll('input[type="checkbox"][required]');
    privacyCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const submitBtn = this.closest('form').querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = !this.checked;
            }
        });
    });
}

async function handleEvaluationForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Basic validation
    if (!validateForm(form)) {
        showNotification('Por favor, complete todos los campos requeridos correctamente.', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando...';
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(form);
        
        // You can add additional data if needed
        formData.append('timestamp', new Date().toISOString());
        formData.append('source', 'evaluation_form');
        
        // Send to your PHP endpoint
        const response = await fetch(form.action, {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        });
        
        if (response.ok) {
            const result = await response.text();
            
            // Show success message
            showNotification('¡Formulario enviado con éxito! Nos pondremos en contacto pronto.', 'success');
            
            // Reset form
            form.reset();
            
            // Log to Google Analytics (if available)
            if (typeof gtag !== 'undefined') {
                gtag('event', 'form_submit', {
                    'event_category': 'Evaluation Form',
                    'event_label': 'Online Evaluation'
                });
            }
            
            // Track conversion (if using Facebook Pixel)
            if (typeof fbq !== 'undefined') {
                fbq('track', 'Lead');
            }
            
        } else {
            throw new Error('Error del servidor');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al enviar el formulario. Por favor, intente nuevamente.', 'error');
        
        // Fallback: Submit normally
        setTimeout(() => {
            form.submit();
        }, 2000);
        
    } finally {
        // Restore button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function handleCallbackForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const successMessage = form.querySelector('.text-success');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Basic validation
    if (!validateForm(form)) {
        showNotification('Por favor, complete todos los campos requeridos.', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Solicitando...';
    submitBtn.disabled = true;
    
    try {
        // Collect form data
        const formData = {
            nombre: form.querySelector('input[placeholder="Nom"]').value,
            telefono: form.querySelector('input[placeholder="Téléphone"]').value,
            timestamp: new Date().toISOString(),
            source: 'callback_form'
        };
        
        // In a real application, you would send this to your backend
        // For now, simulate API call
        await simulateAPIRequest(formData);
        
        // Show success state
        successMessage.style.display = 'block';
        showNotification('¡Solicitud enviada! Le llamaremos pronto.', 'success');
        
        // Reset form after delay
        setTimeout(() => {
            form.reset();
            successMessage.style.display = 'none';
        }, 5000);
        
        // Analytics tracking
        trackFormSubmission('Callback Request');
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al procesar la solicitud. Intente nuevamente.', 'error');
    } finally {
        // Restore button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function handleContactForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Enhanced validation
    if (!validateContactForm(form)) {
        return;
    }
    
    // Show loading state
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando mensaje...';
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(form);
        formData.append('timestamp', new Date().toISOString());
        formData.append('source', 'contact_form');
        
        // Send data
        const response = await fetch(form.action, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showNotification('¡Mensaje enviado con éxito! Le responderemos en breve.', 'success');
            form.reset();
            
            // Analytics
            trackFormSubmission('Contact Form');
            
        } else {
            throw new Error('Error del servidor');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al enviar el mensaje. Por favor, intente más tarde.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// ========== VALIDATION FUNCTIONS ==========

function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            markFieldInvalid(field);
            isValid = false;
        } else {
            markFieldValid(field);
        }
        
        // Email validation
        if (field.type === 'email' && field.value) {
            if (!isValidEmail(field.value)) {
                markFieldInvalid(field);
                isValid = false;
                showFieldError(field, 'Por favor, ingrese un email válido');
            }
        }
        
        // Phone validation
        if (field.type === 'tel' && field.value) {
            if (!isValidPhone(field.value)) {
                markFieldInvalid(field);
                isValid = false;
                showFieldError(field, 'Por favor, ingrese un número de teléfono válido');
            }
        }
    });
    
    return isValid;
}

function validateContactForm(form) {
    const emailField = form.querySelector('input[type="email"]');
    const phoneField = form.querySelector('input[type="tel"]');
    let isValid = true;
    
    // Email validation
    if (emailField && emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Por favor, ingrese un email válido');
        isValid = false;
    }
    
    // Phone validation (optional but if filled, validate)
    if (phoneField && phoneField.value && !isValidPhone(phoneField.value)) {
        showFieldError(phoneField, 'Por favor, ingrese un número de teléfono válido');
        isValid = false;
    }
    
    return isValid && validateForm(form);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    // Basic phone validation for Spanish numbers
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{3,6}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

function markFieldInvalid(field) {
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
}

function markFieldValid(field) {
    field.classList.add('is-valid');
    field.classList.remove('is-invalid');
}

function showFieldError(field, message) {
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.invalid-feedback');
    if (existingError) {
        existingError.remove();
    }
    
    // Create and show new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

// ========== UI ENHANCEMENT FUNCTIONS ==========

function enhanceAccordions() {
    const accordionButtons = document.querySelectorAll('.accordion-button');
    
    accordionButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Add animation class
            this.classList.add('clicked');
            
            // Remove animation class after animation completes
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 300);
            
            // Track FAQ interactions
            const question = this.textContent.trim();
            trackFAQInteraction(question);
        });
    });
}

function enhancePhoneButtons() {
    const phoneButtons = document.querySelectorAll('a[href^="tel:"]');
    
    phoneButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Track phone call clicks
            const phoneNumber = this.getAttribute('href').replace('tel:', '');
            
            // Analytics tracking
            if (typeof gtag !== 'undefined') {
                gtag('event', 'phone_click', {
                    'event_category': 'Contact',
                    'event_label': phoneNumber
                });
            }
            
            // Show confirmation (optional)
            if (!window.confirm(`¿Desea llamar al ${phoneNumber}?`)) {
                e.preventDefault();
            }
        });
    });
    
    // WhatsApp button enhancement
    const whatsappButtons = document.querySelectorAll('a[href*="whatsapp.com"]');
    whatsappButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Track WhatsApp clicks
            if (typeof gtag !== 'undefined') {
                gtag('event', 'whatsapp_click', {
                    'event_category': 'Contact',
                    'event_label': 'WhatsApp Contact'
                });
            }
        });
    });
}

function initSmoothScrolling() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function initFormPersistence() {
    // Save form data to localStorage on input (optional)
    const forms = document.querySelectorAll('form');
    
    forms.forEach((form, formIndex) => {
        const inputs = form.querySelectorAll('input, textarea, select');
        const storageKey = `form_${formIndex}_data`;
        
        // Load saved data
        const savedData = localStorage.getItem(storageKey);
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                inputs.forEach(input => {
                    if (data[input.name]) {
                        input.value = data[input.name];
                    }
                });
            } catch (e) {
                console.error('Error loading saved form data:', e);
            }
        }
        
        // Save on input
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                const formData = {};
                inputs.forEach(inp => {
                    if (inp.name) {
                        formData[inp.name] = inp.value;
                    }
                });
                localStorage.setItem(storageKey, JSON.stringify(formData));
            });
        });
        
        // Clear on successful submit
        form.addEventListener('submit', function() {
            setTimeout(() => {
                localStorage.removeItem(storageKey);
            }, 1000);
        });
    });
}

// ========== NOTIFICATION SYSTEM ==========

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.custom-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `custom-notification alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: '9999',
        maxWidth: '400px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// ========== ANALYTICS AND TRACKING ==========

function trackFormSubmission(formName) {
    // Google Analytics
    if (typeof gtag !== 'undefined') {
        gtag('event', 'conversion', {
            'send_to': 'AW-CONVERSION_ID/form_submit',
            'event_category': 'Form Submission',
            'event_label': formName
        });
    }
    
    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
        fbq('track', 'Lead', {
            content_name: formName
        });
    }
}

function trackFAQInteraction(question) {
    if (typeof gtag !== 'undefined') {
        gtag('event', 'faq_click', {
            'event_category': 'FAQ',
            'event_label': question.substring(0, 100)
        });
    }
}

// ========== HELPER FUNCTIONS ==========

function simulateAPIRequest(data) {
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Simulated API request with data:', data);
            resolve({ success: true });
        }, 1000);
    });
}

// Add CSS for custom notifications
function addNotificationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .custom-notification {
            animation: slideInRight 0.3s ease;
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .accordion-button.clicked {
            transform: scale(0.98);
            transition: transform 0.1s;
        }
        
        .btn-loading {
            position: relative;
            color: transparent !important;
        }
        
        .btn-loading::after {
            content: '';
            position: absolute;
            left: 50%;
            top: 50%;
            width: 20px;
            height: 20px;
            margin: -10px 0 0 -10px;
            border: 2px solid #fff;
            border-radius: 50%;
            border-top-color: transparent;
            animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}

// Initialize styles when DOM loads
document.addEventListener('DOMContentLoaded', addNotificationStyles);

// ========== FORM DATA EXPORT (Optional for debugging) ==========

function exportFormData() {
    const forms = document.querySelectorAll('form');
    const allFormData = {};
    
    forms.forEach((form, index) => {
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        allFormData[`form_${index}`] = data;
    });
    
    console.log('All Form Data:', allFormData);
    return allFormData;
}

// ========== GLOBAL EXPORTS (for debugging) ==========
window.formUtils = {
    exportFormData,
    validateForm,
    showNotification
};
