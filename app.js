// VELORA sculpt - Веб-магазин

// Инициализация Telegram Web App
const tg = window.Telegram.WebApp;

// Инициализация бота
tg.ready();
tg.expand(); // Раскрываем на весь экран
tg.MainButton.hide();

// Показываем пользователя
if (tg.initDataUnsafe.user) {
    const user = tg.initDataUnsafe.user;
    document.getElementById('userName').textContent = `Добро пожаловать, ${user.first_name}!`;
}

// Товары VELORA sculpt
const products = [
    {
        id: 1,
        name: "Гель-лак VELORA Supreme",
        price: 1200,
        description: "Премиальный гель-лак, стойкость 4 недели",
        category: "gel",
        icon: "fas fa-bottle-droplet"
    },
    {
        id: 2,
        name: "Масло для кутикулы",
        price: 850,
        description: "Питательное масло с витамином E",
        category: "oil",
        icon: "fas fa-oil-can"
    },
    {
        id: 3,
        name: "Гель-лак матовый",
        price: 1100,
        description: "Матовая финишная текстура",
        category: "gel",
        icon: "fas fa-paint-roller"
    },
    {
        id: 4,
        name: "Масло для ногтей",
        price: 900,
        description: "Укрепляющее масло с кератином",
        category: "oil",
        icon: "fas fa-hand-sparkles"
    },
    {
        id: 5,
        name: "Набор 'Старт VELORA'",
        price: 3500,
        description: "Гель-лак + база + топ + масло",
        category: "sets",
        icon: "fas fa-gift"
    },
    {
        id: 6,
        name: "Гель-лак 'Красный кардинал'",
        price: 1250,
        description: "Классический красный оттенок",
        category: "gel",
        icon: "fas fa-heart"
    },
    {
        id: 7,
        name: "Ароматизированное масло",
        price: 950,
        description: "Масло с лавандовым ароматом",
        category: "oil",
        icon: "fas fa-spa"
    },
    {
        id: 8,
        name: "Гель-лак 'Ночная сапфир'",
        price: 1300,
        description: "Глубокий синий с перламутром",
        category: "new",
        icon: "fas fa-star"
    },
    {
        id: 9,
        name: "Набор масел VELORA",
        price: 2200,
        description: "3 масла для комплексного ухода",
        category: "sets",
        icon: "fas fa-box-open"
    },
    {
        id: 10,
        name: "Гель-лак 'Нежный персик'",
        price: 1150,
        description: "Пастельный персиковый оттенок",
        category: "new",
        icon: "fas fa-sun"
    }
];

// Корзина
let cart = JSON.parse(localStorage.getItem('velora_cart')) || [];

// Инициализация магазина
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    updateCart();
    
    // Обработчики событий
    document.getElementById('cartBtn').addEventListener('click', openCart);
    document.getElementById('closeCart').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', checkout);
    
    // Категории
    document.querySelectorAll('.category').forEach(btn => {
        btn.addEventListener('click', function() {
            // Снимаем активный класс со всех кнопок
            document.querySelectorAll('.category').forEach(b => {
                b.classList.remove('active');
            });
            // Добавляем активный класс текущей кнопке
            this.classList.add('active');
            // Рендерим товары выбранной категории
            renderProducts(this.dataset.category);
        });
    });
});

// Рендер товаров
function renderProducts(category = 'all') {
    const container = document.getElementById('productsGrid');
    container.innerHTML = '';
    
    // Фильтрация товаров по категории
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(p => p.category === category);
    
    // Если товаров нет
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-box-open" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p>Товары этой категории скоро появятся</p>
            </div>
        `;
        return;
    }
    
    // Создание карточек товаров
    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Проверяем, есть ли товар в корзине
        const inCart = cart.find(item => item.id === product.id);
        const buttonText = inCart ? 'В корзине' : 'В корзину';
        const buttonClass = inCart ? 'add-to-cart added' : 'add-to-cart';
        
        card.innerHTML = `
            <div class="product-image">
                <i class="${product.icon} product-icon"></i>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">${product.price}</div>
                <button class="${buttonClass}" data-id="${product.id}">
                    <i class="fas fa-${inCart ? 'check' : 'cart-plus'}"></i> ${buttonText}
                </button>
            </div>
        `;
        
        // Обработчик кнопки "В корзину"
        const button = card.querySelector('button');
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            
            if (inCart) {
                removeFromCart(product.id);
                button.innerHTML = '<i class="fas fa-cart-plus"></i> В корзину';
                button.classList.remove('added');
            } else {
                addToCart(product);
                button.innerHTML = '<i class="fas fa-check"></i> В корзине';
                button.classList.add('added');
            }
        });
        
        container.appendChild(card);
    });
}

// Добавление в корзину
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${product.name} добавлен в корзину`);
}

// Удаление из корзины
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showNotification('Товар удален из корзины');
}

// Обновление количества
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

// Обновление корзины
function updateCart() {
    // Сохранение в localStorage
    localStorage.setItem('velora_cart', JSON.stringify(cart));
    
    // Обновление счетчика
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
    
    // Обновление списка в корзине
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Ваша корзина пуста</p>
            </div>
        `;
        cartTotal.textContent = '0';
        return;
    }
    
    let itemsHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsHTML += `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="${item.icon}"></i>
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${item.price}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = itemsHTML;
    cartTotal.textContent = total;
    
    // Обработчики для корзины
    cartItems.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), -1));
    });
    
    cartItems.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), 1));
    });
    
    cartItems.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
    });
}

// Открытие корзины
function openCart() {
    document.getElementById('cartPanel').classList.add('open');
}

// Закрытие корзины
function closeCart() {
    document.getElementById('cartPanel').classList.remove('open');
}

// Оформление заказа
function checkout() {
    if (cart.length === 0) {
        showNotification('Корзина пуста!', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderId = 'VEL-' + Date.now();
    
    const orderData = {
        type: 'order',
        order_id: orderId,
        total: total,
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        user: tg.initDataUnsafe.user ? {
            id: tg.initDataUnsafe.user.id,
            username: tg.initDataUnsafe.user.username,
            first_name: tg.initDataUnsafe.user.first_name
        } : null,
        timestamp: new Date().toISOString()
    };
    
    // Отправка данных в бота
    tg.sendData(JSON.stringify(orderData));
    
    // Показ подтверждения
    tg.showAlert(`✅ Заказ VELORA #${orderId} оформлен!\n\n💰 Сумма: ${total} ₽\n🎁 Бонусы: +${total} баллов\n\nОжидайте звонка менеджера для подтверждения и оплаты.`);
    
    // Очистка корзины
    cart = [];
    updateCart();
    closeCart();
    
    // Обновление товаров (кнопки "В корзину")
    const activeCategory = document.querySelector('.category.active');
    renderProducts(activeCategory ? activeCategory.dataset.category : 'all');
}

// Показ уведомлений
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}