// Malawian Payment Gateway Integration
class MalawianPaymentGateway {
    constructor() {
        this.selectedMethod = null;
        this.selectedProvider = null;
        this.cart = JSON.parse(localStorage.getItem('cartData')) || [];
        this.orderAmount = parseInt(localStorage.getItem('cartTotal')) || 15500;
        this.initializeOrderSummary();
        this.initializePaymentMethods();
        this.setupEventListeners();
        this.setupFormValidation();
    }
    
    initializeOrderSummary() {
        const orderSummary = document.querySelector('.order-summary');
        if (this.cart.length > 0) {
            this.renderCartItems();
        } else {
            // Fallback to demo data
            this.renderDemoOrder();
        }
    }
    
    renderCartItems() {
        const orderSummary = document.querySelector('.order-summary');
        let itemsHTML = '<h3>Order Summary</h3>';
        
        let subtotal = 0;
        this.cart.forEach(item => {
            const price = parseInt(item.price.replace(/[^\d]/g, ''));
            const itemTotal = price * item.quantity;
            subtotal += itemTotal;
            
            itemsHTML += `
                <div class="order-item">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p>${item.artist} • Qty: ${item.quantity}</p>
                    </div>
                    <div class="item-price">MK${itemTotal.toLocaleString()}</div>
                </div>
            `;
        });
        
        const processingFee = Math.round(subtotal * 0.03); // 3% processing fee
        const total = subtotal + processingFee;
        
        itemsHTML += `
            <div class="order-item">
                <div class="item-details">
                    <h4>Processing Fee</h4>
                    <p>Payment processing (3%)</p>
                </div>
                <div class="item-price">MK${processingFee.toLocaleString()}</div>
            </div>
            
            <div class="order-item">
                <div class="item-details">
                    <h4>Total Amount</h4>
                    <p>Including all fees</p>
                </div>
                <div class="item-price">MK${total.toLocaleString()}</div>
            </div>
        `;
        
        orderSummary.innerHTML = itemsHTML;
        this.orderAmount = total;
    }
    
    renderDemoOrder() {
        // Keep existing demo order as fallback
        this.orderAmount = 15500;
    }

    initializePaymentMethods() {
        // Initialize payment method selection
        const paymentMethods = document.querySelectorAll('.payment-method');
        paymentMethods.forEach(method => {
            method.addEventListener('click', (e) => {
                if (!e.target.closest('.payment-form')) {
                    this.selectPaymentMethod(method);
                }
            });
        });

        // Initialize mobile money providers
        const providers = document.querySelectorAll('.provider-option');
        providers.forEach(provider => {
            provider.addEventListener('click', () => {
                this.selectMobileMoneyProvider(provider);
            });
        });

        // Update payment button amount
        this.updatePaymentButton();
    }

    selectPaymentMethod(methodElement) {
        // Remove previous selections
        document.querySelectorAll('.payment-method').forEach(m => {
            m.classList.remove('selected');
        });

        // Hide all forms
        document.querySelectorAll('.payment-form').forEach(form => {
            form.classList.remove('active');
        });

        // Select new method
        methodElement.classList.add('selected');
        this.selectedMethod = methodElement.dataset.method;

        // Show corresponding form
        const form = methodElement.querySelector('.payment-form');
        if (form) {
            form.classList.add('active');
        }

        // Enable payment button
        this.updatePaymentButton();

        // Add visual feedback
        this.showNotification(`${this.getMethodName()} selected`, 'success');
    }

    selectMobileMoneyProvider(providerElement) {
        // Remove previous selections
        document.querySelectorAll('.provider-option').forEach(p => {
            p.classList.remove('selected');
        });

        // Select new provider
        providerElement.classList.add('selected');
        this.selectedProvider = providerElement.dataset.provider;

        // Update placeholder based on provider
        const mobileInput = document.getElementById('mobile-number');
        if (this.selectedProvider === 'mpamba') {
            mobileInput.placeholder = 'e.g., +265995123456 (TNM)';
        } else if (this.selectedProvider === 'airtel') {
            mobileInput.placeholder = 'e.g., +265991234567 (Airtel)';
        }

        this.showNotification(`${this.getProviderName()} selected`, 'success');
    }

    setupEventListeners() {
        // Payment button
        const paymentBtn = document.getElementById('proceedPayment');
        paymentBtn.addEventListener('click', () => {
            this.processPayment();
        });

        // Format card number input
        const cardNumberInput = document.getElementById('card-number');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                if (formattedValue.length > 19) {
                    formattedValue = formattedValue.substr(0, 19);
                }
                e.target.value = formattedValue;
            });
        }

        // Format expiry date
        const expiryInput = document.getElementById('expiry-date');
        if (expiryInput) {
            expiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }

        // Format mobile number
        const mobileInput = document.getElementById('mobile-number');
        if (mobileInput) {
            mobileInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/[^0-9+]/g, '');
                if (value.length > 0 && !value.startsWith('+')) {
                    value = '+265' + value;
                }
                e.target.value = value;
            });
        }

        // CVV validation
        const cvvInput = document.getElementById('cvv');
        if (cvvInput) {
            cvvInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/[^0-9]/g, '').substring(0, 4);
            });
        }
    }

    setupFormValidation() {
        // Real-time validation for all payment forms
        const forms = document.querySelectorAll('.payment-form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, select');
            inputs.forEach(input => {
                input.addEventListener('input', () => {
                    this.validateField(input);
                    this.updatePaymentButton();
                });

                input.addEventListener('blur', () => {
                    this.validateField(input);
                });
            });
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove previous error styling
        field.style.borderColor = '';

        switch (field.id) {
            case 'mobile-number':
                const mobileRegex = /^\+265[0-9]{9}$/;
                isValid = mobileRegex.test(value);
                errorMessage = 'Please enter a valid Malawian mobile number (+265xxxxxxxxx)';
                break;

            case 'mobile-pin':
                isValid = value.length >= 4 && value.length <= 6 && /^\d+$/.test(value);
                errorMessage = 'PIN must be 4-6 digits';
                break;

            case 'card-number':
                const cardNumber = value.replace(/\s/g, '');
                isValid = cardNumber.length >= 13 && cardNumber.length <= 19 && /^\d+$/.test(cardNumber);
                errorMessage = 'Please enter a valid card number';
                break;

            case 'expiry-date':
                const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
                isValid = expiryRegex.test(value);
                if (isValid) {
                    const [month, year] = value.split('/');
                    const currentDate = new Date();
                    const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
                    isValid = expiryDate > currentDate;
                    errorMessage = 'Card has expired';
                } else {
                    errorMessage = 'Please enter expiry date as MM/YY';
                }
                break;

            case 'cvv':
                isValid = value.length >= 3 && value.length <= 4 && /^\d+$/.test(value);
                errorMessage = 'CVV must be 3-4 digits';
                break;

            case 'account-number':
                isValid = value.length >= 8 && /^\d+$/.test(value);
                errorMessage = 'Please enter a valid account number';
                break;

            default:
                isValid = value.length > 0;
                errorMessage = 'This field is required';
        }

        // Apply validation styling
        if (!isValid && value.length > 0) {
            field.style.borderColor = '#ff6b6b';
            field.title = errorMessage;
        } else if (isValid && value.length > 0) {
            field.style.borderColor = '#4caf50';
            field.title = '';
        }

        return isValid;
    }

    updatePaymentButton() {
        const paymentBtn = document.getElementById('proceedPayment');
        const isFormValid = this.isCurrentFormValid();
        
        paymentBtn.disabled = !this.selectedMethod || !isFormValid;
        
        if (this.selectedMethod) {
            paymentBtn.innerHTML = `<i class="fas fa-lock"></i> Pay with ${this.getMethodName()} - MK${this.orderAmount.toLocaleString()}`;
        } else {
            paymentBtn.innerHTML = `<i class="fas fa-lock"></i> Complete Payment - MK${this.orderAmount.toLocaleString()}`;
        }
    }

    isCurrentFormValid() {
        if (!this.selectedMethod) return false;

        const activeForm = document.querySelector(`#${this.selectedMethod.replace('-', '-')}-form`);
        if (!activeForm || !activeForm.classList.contains('active')) return false;

        const requiredFields = activeForm.querySelectorAll('input[required], select[required]');
        let allValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim() || !this.validateField(field)) {
                allValid = false;
            }
        });

        // Additional validation for mobile money
        if (this.selectedMethod === 'mobile-money' && !this.selectedProvider) {
            allValid = false;
        }

        return allValid;
    }

    async processPayment() {
        if (!this.isCurrentFormValid()) {
            this.showNotification('Please complete all required fields correctly', 'error');
            return;
        }

        // Show processing overlay
        const overlay = document.getElementById('processingOverlay');
        overlay.style.display = 'flex';

        try {
            // Simulate payment processing based on method
            const result = await this.simulatePaymentProcessing();
            
            if (result.success) {
                this.handlePaymentSuccess(result);
            } else {
                this.handlePaymentError(result.error);
            }
        } catch (error) {
            this.handlePaymentError('Payment processing failed. Please try again.');
        } finally {
            // Hide processing overlay
            overlay.style.display = 'none';
        }
    }

    async simulatePaymentProcessing() {
        // Simulate different processing times for different methods
        const processingTimes = {
            'mobile-money': 3000,
            'bank-transfer': 4000,
            'card': 2500,
            'cash': 1500
        };

        const processingTime = processingTimes[this.selectedMethod] || 3000;

        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate success rate (95% success)
                const isSuccess = Math.random() > 0.05;
                
                if (isSuccess) {
                    resolve({
                        success: true,
                        transactionId: this.generateTransactionId(),
                        method: this.selectedMethod,
                        provider: this.selectedProvider,
                        amount: this.orderAmount
                    });
                } else {
                    resolve({
                        success: false,
                        error: this.getRandomError()
                    });
                }
            }, processingTime);
        });
    }

    handlePaymentSuccess(result) {
        // Store payment details
        localStorage.setItem('paymentResult', JSON.stringify(result));
        
        // Show success notification
        this.showNotification('Payment successful! Redirecting to confirmation...', 'success');
        
        // Redirect to success page
        setTimeout(() => {
            window.location.href = 'payment-success.html';
        }, 2000);
    }

    handlePaymentError(error) {
        this.showNotification(error, 'error');
        
        // Reset form or show retry options
        const paymentBtn = document.getElementById('proceedPayment');
        paymentBtn.innerHTML = `<i class="fas fa-redo"></i> Retry Payment - MK${this.orderAmount.toLocaleString()}`;
    }

    generateTransactionId() {
        const prefix = {
            'mobile-money': 'MM',
            'bank-transfer': 'BT',
            'card': 'CD',
            'cash': 'CH'
        };

        const methodPrefix = prefix[this.selectedMethod] || 'PY';
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.random().toString(36).substr(2, 4).toUpperCase();
        
        return `${methodPrefix}${timestamp}${random}`;
    }

    getRandomError() {
        const errors = [
            'Insufficient funds in account',
            'Network connection timeout',
            'Invalid PIN entered',
            'Daily transaction limit exceeded',
            'Card expired or blocked'
        ];
        
        return errors[Math.floor(Math.random() * errors.length)];
    }

    getMethodName() {
        const names = {
            'mobile-money': 'Mobile Money',
            'bank-transfer': 'Bank Transfer',
            'card': 'Credit/Debit Card',
            'cash': 'Cash Payment'
        };
        
        return names[this.selectedMethod] || 'Payment Method';
    }

    getProviderName() {
        const names = {
            'mpamba': 'TNM Mpamba',
            'airtel': 'Airtel Money'
        };
        
        return names[this.selectedProvider] || 'Mobile Money';
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `payment-notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;

        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : '#ff6b6b'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
}

// Enhanced Mobile Money Integration for Malawi
class MalawianMobileMoneyAPI {
    constructor() {
        this.endpoints = {
            mpamba: 'https://api.tnm.co.mw/mpamba/v1',
            airtel: 'https://api.airtel.mw/money/v1'
        };
        
        this.config = {
            mpamba: {
                merchantId: 'STREAMMW001',
                apiKey: 'your-mpamba-api-key'
            },
            airtel: {
                merchantId: 'STREAMMW002',
                apiKey: 'your-airtel-api-key'
            }
        };
    }

    async initiateMobileMoneyPayment(provider, phoneNumber, amount, pin) {
        try {
            const payload = {
                merchant_id: this.config[provider].merchantId,
                phone_number: phoneNumber,
                amount: amount,
                currency: 'MWK',
                transaction_ref: this.generateTransactionRef(),
                description: 'StreamMW Beat Purchase',
                pin: pin
            };

            // This would be your actual API call
            const response = await this.mockAPICall(provider, payload);
            return response;
        } catch (error) {
            throw new Error(`Mobile money payment failed: ${error.message}`);
        }
    }

    async mockAPICall(provider, payload) {
        // Simulate API response delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate success/failure
        if (Math.random() > 0.1) { // 90% success rate
            return {
                success: true,
                transaction_id: this.generateTransactionRef(),
                status: 'completed',
                message: 'Payment successful'
            };
        } else {
            throw new Error('Payment declined by mobile money provider');
        }
    }

    generateTransactionRef() {
        return 'TXN' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
}

// Banking Integration for Malawi
class MalawianBankingAPI {
    constructor() {
        this.supportedBanks = {
            'standard': 'Standard Bank Malawi',
            'nb': 'National Bank of Malawi',
            'fmb': 'First Merchant Bank',
            'nbs': 'NBS Bank',
            'cdh': 'CDH Investment Bank',
            'nico': 'NICO Bank',
            'opportunity': 'Opportunity Bank'
        };
    }

    async initiateBankTransfer(bankCode, accountNumber, amount, accountHolder) {
        try {
            const payload = {
                bank_code: bankCode,
                account_number: accountNumber,
                account_holder: accountHolder,
                amount: amount,
                currency: 'MWK',
                reference: this.generateBankReference(),
                description: 'StreamMW Beat Purchase'
            };

            // This would integrate with Malawian banking APIs
            const response = await this.mockBankTransfer(payload);
            return response;
        } catch (error) {
            throw new Error(`Bank transfer failed: ${error.message}`);
        }
    }

    async mockBankTransfer(payload) {
        // Simulate bank processing time
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        return {
            success: true,
            reference: payload.reference,
            status: 'pending',
            estimated_completion: '2-24 hours',
            message: 'Bank transfer initiated successfully'
        };
    }

    generateBankReference() {
        return 'BNK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
}

// Card Payment Integration
class MalawianCardPaymentAPI {
    constructor() {
        this.supportedCards = ['visa', 'mastercard'];
        this.apiEndpoint = 'https://api.payments.mw/cards/v1';
    }

    async processCardPayment(cardDetails, amount) {
        try {
            const payload = {
                card_number: cardDetails.number.replace(/\s/g, ''),
                expiry_month: cardDetails.expiry.split('/')[0],
                expiry_year: '20' + cardDetails.expiry.split('/')[1],
                cvv: cardDetails.cvv,
                cardholder_name: cardDetails.name,
                amount: amount,
                currency: 'MWK',
                merchant_ref: this.generateCardReference()
            };

            const response = await this.mockCardProcessing(payload);
            return response;
        } catch (error) {
            throw new Error(`Card payment failed: ${error.message}`);
        }
    }

    async mockCardProcessing(payload) {
        // Simulate card processing
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        // Simulate 3D Secure if needed
        const requires3DS = Math.random() > 0.7;
        
        if (requires3DS) {
            return {
                success: false,
                requires_3ds: true,
                auth_url: 'https://3ds.payments.mw/auth',
                message: '3D Secure authentication required'
            };
        }

        return {
            success: true,
            transaction_id: payload.merchant_ref,
            status: 'completed',
            message: 'Card payment successful'
        };
    }

    generateCardReference() {
        return 'CRD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
}

// Initialize payment gateway when page loads
document.addEventListener('DOMContentLoaded', function() {
    const paymentGateway = new MalawianPaymentGateway();
    const mobileMoneyAPI = new MalawianMobileMoneyAPI();
    const bankingAPI = new MalawianBankingAPI();
    const cardPaymentAPI = new MalawianCardPaymentAPI();
    
    // Make APIs available globally for integration
    window.paymentGateway = paymentGateway;
    window.mobileMoneyAPI = mobileMoneyAPI;
    window.bankingAPI = bankingAPI;
    window.cardPaymentAPI = cardPaymentAPI;
});

// Currency conversion utility
class MalawianCurrencyConverter {
    constructor() {
        this.exchangeRates = {
            'USD': 1030.50,  // 1 USD = 1030.50 MWK (example rate)
            'EUR': 1125.30,  // 1 EUR = 1125.30 MWK
            'GBP': 1285.75,  // 1 GBP = 1285.75 MWK
            'ZAR': 55.25     // 1 ZAR = 55.25 MWK
        };
    }

    convertToMWK(amount, fromCurrency) {
        if (fromCurrency === 'MWK') return amount;
        const rate = this.exchangeRates[fromCurrency];
        return rate ? Math.round(amount * rate) : amount;
    }

    convertFromMWK(amount, toCurrency) {
        if (toCurrency === 'MWK') return amount;
        const rate = this.exchangeRates[toCurrency];
        return rate ? Math.round(amount / rate * 100) / 100 : amount;
    }

    formatMWK(amount) {
        return `MK${amount.toLocaleString()}`;
    }
}

// Export for use in other scripts
window.MalawianCurrencyConverter = MalawianCurrencyConverter;