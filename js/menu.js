/**
 * Chez Loman - Page Menu
 * Chargement des plats depuis JSON, affichage, panier, commande WhatsApp
 */

(function() {
  'use strict';

  const WHATSAPP_NUMBER = '2250000000000'; // À remplacer par le vrai numéro
  const menuGrid = document.getElementById('menuGrid');
  const cartBtn = document.getElementById('cartBtn');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCart = document.getElementById('closeCart');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');
  const whatsappOrder = document.getElementById('whatsappOrder');

  let menuData = { plats: [], categories: {} };

  // Charger le menu
  async function loadMenu() {
    try {
      const res = await fetch('data/menu.json');
      menuData = await res.json();
      renderMenu(menuData.plats);
      initFilters();
    } catch (err) {
      console.error('Erreur chargement menu:', err);
      menuGrid.innerHTML = '<p class="text-danger">Impossible de charger le menu. Vérifiez la connexion.</p>';
    }
  }

  function renderMenu(plats) {
    const catLabels = menuData.categories || {};
    menuGrid.innerHTML = plats.map(p => `
      <div class="col-sm-6 col-lg-4 col-xl-3" data-cat="${p.categorie}">
        <div class="card card-plat h-100">
          <img src="${p.image}" alt="${p.nom}" class="card-img-top" onerror="this.src='images/logo-loman (2).png'">
          <div class="card-body d-flex flex-column">
            <span class="badge mb-2" style="width: fit-content; background: var(--vert-principal);">${catLabels[p.categorie] || p.categorie}</span>
            <h5 class="card-title">${p.nom}</h5>
            <p class="card-text small text-muted flex-grow-1">${p.description}</p>
            <div class="d-flex justify-content-between align-items-center mt-2">
              <span class="prix">${p.prix} F CFA</span>
              <button class="btn btn-sm btn-loman add-cart" data-id="${p.id}" data-nom="${p.nom}" data-prix="${p.prix}">Commander</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.add-cart').forEach(btn => {
      btn.addEventListener('click', function() {
        const plat = menuData.plats.find(p => p.id == this.dataset.id);
        if (plat) window.addToCart(plat);
      });
    });
  }

  function initFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const cat = this.dataset.cat;
        document.querySelectorAll('#menuGrid > [data-cat]').forEach(el => {
          el.style.display = (cat === 'all' || el.dataset.cat === cat) ? '' : 'none';
        });
      });
    });
  }

  // UI du panier
  window.updateCartUI = function() {
    const cart = window.getCart();
    const total = window.getCartTotal();

    if (cartCount) cartCount.textContent = cart.reduce((s, i) => s + (i.qty || 1), 0);
    if (cartTotal) cartTotal.textContent = total.toLocaleString('fr-FR') + ' F CFA';

    if (cartItems) {
      if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-muted text-center py-4">Votre panier est vide.</p>';
      } else {
        cartItems.innerHTML = cart.map(item => `
          <div class="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom" style="border-color: var(--border-color) !important;">
            <div>
              <strong>${item.nom}</strong>
              <br><small class="text-muted">${item.qty || 1} × ${item.prix} F CFA</small>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span>${(item.prix * (item.qty || 1)).toLocaleString('fr-FR')} F</span>
              <button class="btn btn-sm btn-outline-danger remove-item" data-id="${item.id}">×</button>
            </div>
          </div>
        `).join('');

        cartItems.querySelectorAll('.remove-item').forEach(btn => {
          btn.addEventListener('click', () => {
            window.removeFromCart(parseInt(btn.dataset.id));
          });
        });
      }
    }

    // Lien WhatsApp
    if (whatsappOrder) {
      const text = cart.length ? `Bonjour, je souhaite commander :\n${cart.map(i => `- ${i.qty || 1}× ${i.nom} (${i.prix} F CFA)`).join('\n')}\n\nTotal : ${total.toLocaleString('fr-FR')} F CFA` : 'Bonjour, je souhaite commander.';
      whatsappOrder.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      whatsappOrder.target = '_blank';
      whatsappOrder.rel = 'noopener';
    }
  };

  // Ouvrir / fermer panier
  if (cartBtn) cartBtn.addEventListener('click', () => {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  });

  function closeCartPanel() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  if (closeCart) closeCart.addEventListener('click', closeCartPanel);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCartPanel);

  // Init
  loadMenu();
  window.updateCartUI();
})();
