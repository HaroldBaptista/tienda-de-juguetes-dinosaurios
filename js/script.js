const services = [
    { id: 1, name: "T-Rex Gigante", desc: "50cm con rugidos reales", price: 620, category: "carnivoro", img: "img/T-Rex Gigante.jpg" },
    { id: 2, name: "Triceratops Bebé", desc: "Suave y abrazable", price: 240, category: "herbivoro", img: "img/triceratops-bebe.jpg" },
    { id: 3, name: "Velociraptor Azul", desc: "Réplica Jurassic World", price: 415, category: "carnivoro", img: "img/Velociraptor Azul.jpg" },
    { id: 4, name: "Pteranodon Volador", desc: "Con control remoto", price: 900, category: "volador", img: "img/Pteranodon Volador.jpg" },
    { id: 5, name: "Mosasaurus", desc: "Nada de verdad en agua", price: 760, category: "acuatico", img: "img/Mosasaurus.jpeg" },
    { id: 6, name: "Brontosaurus XXL", desc: "1 metro de largo", price: 1035, category: "herbivoro", img: "img/Brontosaurus XXL.jpg" }
];

let cart = JSON.parse(localStorage.getItem('dinoCart')) || [];

// === CONTADOR DEL CARRITO ===
function updateCartCount() {
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    $('#cartCount').text(total || '0');
}

function saveCart() {
    localStorage.setItem('dinoCart', JSON.stringify(cart));
}

// === PÁGINA PRINCIPAL (index.html) ===
if (document.getElementById('servicesContainer')) {
    function renderServices(filter = 'all', search = '') {
        $('#servicesContainer').empty();
        services
            .filter(s => (filter === 'all' || s.category === filter) && s.name.toLowerCase().includes(search.toLowerCase()))
            .forEach(s => {
                $('#servicesContainer').append(`
                    <div class="col">
                        <div class="card h-100 shadow-sm">
                            <img src="${s.img}" class="card-img-top" alt="${s.name}" 
                                 onerror="this.src='https://via.placeholder.com/400x320/2c8a5a/ffffff?text=Dino+Bebé'">
                            <div class="card-body d-flex flex-column">
                                <h5 class="card-title">${s.name}</h5>
                                <p class="card-text text-muted">${s.desc}</p>
                                <div class="mt-auto">
                                    <p class="h4 text-success fw-bold mb-3">Bs ${s.price}</p>
                                    <button class="btn btn-success w-100 add-to-cart" data-id="${s.id}">
                                        Añadir al carrito
                                    </button>
                                </div>
                            </div>
                            <div class="card-footer text-center bg-light">
                                <small class="text-muted">${s.category.toUpperCase()}</small>
                            </div>
                        </div>
                    </div>
                `);
            });
    }

    $(document).ready(function () {
        renderServices();
        updateCartCount();

        $('#categoryFilter, #searchInput').on('input change', function () {
            renderServices($('#categoryFilter').val(), $('#searchInput').val());
        });

        $(document).on('click', '.add-to-cart', function () {
            const id = parseInt($(this).data('id'));
            const item = cart.find(i => i.id === id);
            if (item) item.qty++;
            else cart.push({ id, qty: 1 });
            saveCart();
            updateCartCount();
            $(this).closest('.card').effect("bounce", { times: 3 }, 300);
        });
    });
}

// === CARRITO (carrito.html) - 100% CORREGIDO PARA MODO OSCURO ===
if (document.getElementById('cartItems')) {
    function renderCart() {
        const container = $('#cartItems');
        container.empty();
        let total = 0;

        if (cart.length === 0) {
            container.html(`
                <div class="text-center py-5">
                    <h4 class="text-muted">Tu carrito está vacío</h4>
                    <p class="text-muted">¡Explora nuestros dinosaurios!</p>
                </div>
            `);
            $('#cartTotal').html('<strong class="fs-3 text-success">Total: Bs 0</strong>');
            return;
        }

        cart.forEach((item, i) => {
            const s = services.find(x => x.id === item.id);
            const subtotal = s.price * item.qty;
            total += subtotal;

            container.append(`
                <div class="cart-item-card rounded-4 p-4 mb-4 shadow-lg border-0">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h5 class="mb-0 fw-bold text-primary">${s.name}</h5>
                        <button class="btn btn-danger btn-sm rounded-circle remove-item" data-index="${i}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <p class="text-muted mb-3 fs-6">Bs ${s.price} c/u</p>
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center gap-3">
                            <button class="btn btn-outline-secondary decrease rounded-circle" data-index="${i}">−</button>
                            <span class="fw-bold fs-3 text-white px-4">${item.qty}</span>
                            <button class="btn btn-outline-secondary increase rounded-circle" data-index="${i}">+</button>
                        </div>
                        <h4 class="mb-0 text-success fw-bold">Bs ${subtotal}</h4>
                    </div>
                </div>
            `);
        });

        $('#cartTotal').html(`<strong class="fs-2 text-success">Total: Bs ${total}</strong>`);
    }

    $(document).ready(function () {
        renderCart();
        updateCartCount();

        $(document).on('click', '.increase', function () {
            cart[$(this).data('index')].qty++;
            renderCart(); saveCart(); updateCartCount();
        });

        $(document).on('click', '.decrease', function () {
            const idx = $(this).data('index');
            if (cart[idx].qty > 1) cart[idx].qty--;
            else cart.splice(idx, 1);
            renderCart(); saveCart(); updateCartCount();
        });

        $(document).on('click', '.remove-item', function () {
            cart.splice($(this).data('index'), 1);
            renderCart(); saveCart(); updateCartCount();
        });

        $('#confirmOrder').click(function () {
            if (cart.length === 0) return;
            let summary = '<h5 class="text-center mb-4 fw-bold">¡Gracias por tu compra!</h5><ul class="list-unstyled">';
            let total = 0;
            cart.forEach(item => {
                const s = services.find(x => x.id === item.id);
                summary += `<li class="mb-3 fs-5"><strong>${item.qty} × ${s.name}</strong> → Bs ${s.price * item.qty}</li>`;
                total += s.price * item.qty;
            });
            summary += `</ul><h3 class="text-center text-success fw-bold mt-4">Total: Bs ${total}</h3>`;
            $('#orderSummary').html(summary);
            $('#orderModal').modal('show');
            cart = [];
            saveCart();
            renderCart();
            updateCartCount();
        });
    });
}

// === CONTACTO ===
if (document.getElementById('contactForm')) {
    $('#contactForm').on('submit', function (e) {
        e.preventDefault();
        let valid = true;
        $('.error').removeClass('error');
        $('.error-msg').hide();

        if (!$('#contactName').val().trim()) { $('#contactName').addClass('error'); $('#nameError').show(); valid = false; }
        if (!/^\S+@\S+\.\S+$/.test($('#contactEmail').val())) { $('#contactEmail').addClass('error'); $('#emailError').show(); valid = false; }
        if (!$('#contactMessage').val().trim()) { $('#contactMessage').addClass('error'); $('#msgError').show(); valid = false; }

        if (valid) {
            $('#contactSuccess').removeClass('d-none').hide().fadeIn();
            this.reset();
            setTimeout(() => $('#contactSuccess').fadeOut(), 6000);
        }
    });
}

// === MODO OSCURO ===
$(document).ready(function () {
    if (localStorage.getItem('dinoTheme') === 'dark') {
        $('body').addClass('dark-mode');
        $('#themeToggle').removeClass('fa-moon').addClass('fa-sun');
    }

    $('#themeToggle').on('click', function () {
        $('body').toggleClass('dark-mode');
        const dark = $('body').hasClass('dark-mode');
        $(this).toggleClass('fa-moon fa-sun');
        localStorage.setItem('dinoTheme', dark ? 'dark' : 'light');
    });

    updateCartCount();
});