// Sample data
const menuItems = [
    {
        id: 1,
        name: 'Margherita',
        description: 'Classic tomato, mozzarella, and basil',
        price: 12,
        image: 'https://via.placeholder.com/300x200?text=Margherita',
        category: 'vegetarian'
    },
    {
        id: 2,
        name: 'Pepperoni',
        description: 'Pepperoni, mozzarella, and tomato sauce',
        price: 15,
        image: 'https://via.placeholder.com/300x200?text=Pepperoni',
        category: 'meat'
    },
    {
        id: 3,
        name: 'BBQ Chicken',
        description: 'BBQ chicken, red onions, and cilantro',
        price: 16,
        image: 'https://via.placeholder.com/300x200?text=BBQ+Chicken',
        category: 'meat'
    },
    {
        id: 4,
        name: 'Veggie Supreme',
        description: 'Bell peppers, mushrooms, olives, and onions',
        price: 14,
        image: 'https://via.placeholder.com/300x200?text=Veggie+Supreme',
        category: 'vegetarian'
    }
];

const toppings = [
    { name: 'Extra Cheese', price: 50 },
    { name: 'Mushrooms', price: 30 },
    { name: 'Pepperoni', price: 25 },
    { name: 'Olives', price: 15 },
    { name: 'Bell Peppers', price: 18
    
     }
];

let currentUser = null;
let cart = [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// DOM elements
const menuGrid = document.getElementById('menu-grid');
const cartElement = document.getElementById('cart');
const checkoutForm = document.getElementById('checkout-form');
const authModal = document.getElementById('auth-modal');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const startOrderBtn = document.getElementById('start-order-btn');
const trackBtn = document.getElementById('track-btn');
const orderIdInput = document.getElementById('order-id-input');
const mapContainer = document.getElementById('map-container');
const statusText = document.getElementById('status-text');
const estimatedTime = document.getElementById('estimated-time');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
    setupEventListeners();
    checkAuthStatus();
});

// Load menu items
function loadMenu(filter = 'all') {
    menuGrid.innerHTML = '';
    const filteredItems = filter === 'all' ? menuItems : menuItems.filter(item => item.category === filter);
    
    filteredItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="price">$${item.price}</div>
                <div class="customize">
                    <select class="size-select">
                        <option value="small">Small - $${item.price}</option>
                        <option value="medium">Medium - $${item.price + 3}</option>
                        <option value="large">Large - $${item.price + 6}</option>
                        <option value="xl">Extra Large - $${item.price + 10}</option>
                    </select>
                    <div class="toppings">
                        ${toppings.map(topping => `
                            <label>
                                <input type="checkbox" value="${topping.name}" data-price="${topping.price}">
                                ${topping.name} (+$${topping.price})
                            </label>
                        `).join('')}
                    </div>
                </div>
                <button class="add-to-cart" data-id="${item.id}">Add to Cart</button>
            </div>
        `;
        menuGrid.appendChild(menuItem);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Menu filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            loadMenu(e.target.dataset.filter);
        });
    });

    // Add to cart
    menuGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            if (!currentUser) {
                showAuthModal();
                return;
            }
            const itemId = parseInt(e.target.dataset.id);
            const menuItem = e.target.closest('.menu-item');
            const size = menuItem.querySelector('.size-select').value;
            const selectedToppings = Array.from(menuItem.querySelectorAll('input[type="checkbox"]:checked')).map(cb => ({
                name: cb.value,
                price: parseFloat(cb.dataset.price)
            }));
            
            addToCart(itemId, size, selectedToppings);
        }
    });

    // Auth buttons
    loginBtn.addEventListener('click', () => showAuthModal('login'));
    signupBtn.addEventListener('click', () => showAuthModal('signup'));

    // Start order
    startOrderBtn.addEventListener('click', () => {
        if (!currentUser) {
            showAuthModal();
        } else {
            document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Auth forms
    document.getElementById('login').addEventListener('submit', handleLogin);
    document.getElementById('signup').addEventListener('submit', handleSignup);

    // Modal close
    document.querySelector('.close').addEventListener('click', () => {
        authModal.style.display = 'none';
    });

    // Track order
    trackBtn.addEventListener('click', trackOrder);

    // Feedback
    document.getElementById('feedback-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you for your feedback!');
        e.target.reset();
    });

    // Rating stars
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', (e) => {
            const rating = e.target.dataset.rating;
            document.querySelectorAll('.star').forEach(s => {
                s.classList.toggle('active', s.dataset.rating <= rating);
            });
        });
    });
}

// Check authentication status
function checkAuthStatus() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        currentUser = user;
        loginBtn.style.display = 'none';
        signupBtn.style.display = 'none';
        document.querySelector('.auth-buttons').innerHTML = `<span>Welcome, ${user.name}!</span>`;
    }
}

// Show auth modal
function showAuthModal(type = 'login') {
    authModal.style.display = 'block';
    document.getElementById('login-form').style.display = type === 'login' ? 'block' : 'none';
    document.getElementById('signup-form').style.display = type === 'signup' ? 'block' : 'none';
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Simulate login (in real app, this would be an API call)
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        authModal.style.display = 'none';
        checkAuthStatus();
        updateCartDisplay();
    } else {
        document.getElementById('auth-message').textContent = 'Invalid email or password';
    }
}

// Handle signup
function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const phone = document.getElementById('signup-phone').value;
    const address = document.getElementById('signup-address').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    users.push({ name, email, password, phone, address });
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = { name, email, phone, address };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    authModal.style.display = 'none';
    checkAuthStatus();
    updateCartDisplay();
}

// Add to cart
function addToCart(itemId, size, selectedToppings) {
    const item = menuItems.find(i => i.id === itemId);
    let price = item.price;
    
    if (size === 'medium') price += 3;
    else if (size === 'large') price += 6;
    else if (size === 'xl') price += 10;
    
    selectedToppings.forEach(topping => {
        price += topping.price;
    });
    
    cart.push({
        id: itemId,
        name: item.name,
        size,
        toppings: selectedToppings,
        price
    });
    
    updateCartDisplay();
    alert('Added to cart!');
}

// Update cart display
function updateCartDisplay() {
    if (cart.length === 0) {
        cartElement.innerHTML = '<p>Your cart is empty. Add some pizzas from the menu!</p>';
        checkoutForm.style.display = 'none';
        return;
    }
    
    let cartHTML = '<h3>Your Cart</h3>';
    let total = 0;
    
    cart.forEach((item, index) => {
        total += item.price;
        cartHTML += `
            <div class="cart-item">
                <img src="${menuItems.find(i => i.id === item.id).image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name} (${item.size})</h4>
                    <p>Toppings: ${item.toppings.map(t => t.name).join(', ') || 'None'}</p>
                    <p>Price: $${item.price.toFixed(2)}</p>
                </div>
                <button onclick="removeFromCart(${index})">Remove</button>
            </div>
        `;
    });
    
    cartHTML += `<div class="cart-total">Total: $${total.toFixed(2)}</div>`;
    cartHTML += '<button class="checkout-btn" onclick="showCheckout()">Checkout</button>';
    
    cartElement.innerHTML = cartHTML;
}

// Remove from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

// Show checkout
function showCheckout() {
    checkoutForm.style.display = 'block';
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
}

// Handle order submission
document.getElementById('order-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const deliveryAddress = document.getElementById('delivery-address').value;
    const paymentMethod = document.getElementById('payment-method').value;
    
    const orderId = 'ORD' + Date.now();
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    
    const order = {
        id: orderId,
        items: cart,
        total,
        deliveryAddress,
        paymentMethod,
        status: 'Preparing',
        timestamp: new Date().toISOString()
    };
    
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    cart = [];
    updateCartDisplay();
    
    alert(`Order placed successfully! Your order ID is ${orderId}. Estimated delivery time: 30 minutes.`);
    
    // Show tracking
    document.getElementById('track').scrollIntoView({ behavior: 'smooth' });
});

// Track order
function trackOrder() {
    const orderId = orderIdInput.value;
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
        mapContainer.style.display = 'block';
        statusText.textContent = `Status: ${order.status}`;
        estimatedTime.textContent = 'Estimated delivery: 30 minutes';
        
        // Simulate map (in real app, integrate with Google Maps)
        document.getElementById('map').innerHTML = '<p>Map would be displayed here with restaurant and delivery locations.</p>';
    } else {
        alert('Order not found. Please check your order ID.');
    }
}
