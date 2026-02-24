/**
 * Chez Loman Restaurant - Script principal
 * Gestion thème clair/sombre, panier, interactions
 */

(function() {
  'use strict';

// THÈME CLAIR / SOMBRE
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  function initTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
  }

  function updateThemeIcon(theme) {
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre');
    }
  }

  function toggleTheme() {
    const current = html.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
  }

  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
  initTheme();

  // PANIER (pour menu.html)
  const CART_KEY = 'loman_cart';

  window.getCart = function() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  };

  window.saveCart = function(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    if (typeof window.updateCartUI === 'function') window.updateCartUI();
  };

  window.addToCart = function(plat) {
    const cart = window.getCart();
    const existing = cart.find(i => i.id === plat.id);
    if (existing) existing.qty = (existing.qty || 1) + 1;
    else cart.push({ ...plat, qty: 1 });
    window.saveCart(cart);
  };

  window.removeFromCart = function(id) {
    const cart = window.getCart().filter(i => i.id !== id);
    window.saveCart(cart);
  };

  window.clearCart = function() {
    window.saveCart([]);
  };

  window.getCartTotal = function() {
    return window.getCart().reduce((sum, i) => sum + (i.prix * (i.qty || 1)), 0);
  };
})();
