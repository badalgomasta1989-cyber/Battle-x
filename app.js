/**
 * ============================================
 * GT BATTLE - FFF TOURNAMENT APP
 * Premium JavaScript Functionality
 * ============================================
 */

// ========== APP STATE MANAGEMENT ==========
const AppState = {
    coins: 2450,
    user: {
        name: 'Player',
        uid: null,
        ign: null,
        email: null,
        phone: null
    },
    tournaments: [],
    notifications: [
        {
            id: 1,
            title: 'Tournament Starting Soon!',
            text: 'Solo Rush Championship starts in 30 minutes. Get ready!',
            time: '2 min ago',
            type: 'primary',
            read: false
        },
        {
            id: 2,
            title: 'Reward Credited',
            text: '₹500 has been added to your wallet.',
            time: '1 hour ago',
            type: 'success',
            read: false
        },
        {
            id: 3,
            title: 'New Tournament Available',
            text: 'Weekend War with ₹15,000 prize pool is now open!',
            time: '3 hours ago',
            type: 'info',
            read: false
        }
    ],
    settings: {
        soundEnabled: true,
        notificationsEnabled: true,
        darkMode: true
    }
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Simulate loading screen
    setTimeout(() => {
        hideLoading();
        showToast('Welcome to GT Battle!', 'success');
    }, 2500);

    // Initialize all systems
    initScrollAnimations();
    initCounters();
    initPullToRefresh();
    initKeyboardShortcuts();
    initServiceWorker();
    renderNotifications();
    
    // Track page view
    trackEvent('page_view', { 
        page: 'home', 
        timestamp: new Date().toISOString() 
    });
}

// ========== LOADING SCREEN ==========
function hideLoading() {
    const loader = document.getElementById('loadingScreen');
    if (!loader) return;
    
    loader.style.opacity = '0';
    loader.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        loader.style.display = 'none';
    }, 500);
}

// ========== NAVIGATION ==========
function setActiveNav(element) {
    // Remove active from all
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active to clicked
    element.classList.add('active');
    
    // Handle navigation
    const page = element.querySelector('span').textContent.trim();
    handleNavigation(page);
}

function handleNavigation(page) {
    const pages = {
        'Home': () => {
            showToast('Home refreshed', 'info');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        'Tournaments': () => {
            showToast('Tournaments page - Coming Soon!', 'info');
            // PLACEHOLDER: Load tournaments view
            // loadPage('tournaments');
        },
        'Wallet': () => {
            showToast(`Wallet Balance: ₹${AppState.coins.toLocaleString()}`, 'info');
            // PLACEHOLDER: Load wallet view
            // loadPage('wallet');
        },
        'Profile': () => {
            showToast('Profile page - Coming Soon!', 'info');
            // PLACEHOLDER: Load profile view
            // loadPage('profile');
        }
    };
    
    if (pages[page]) {
        pages[page]();
    }
    
    trackEvent('navigation', { page });
}

// ========== TOURNAMENT JOINING SYSTEM ==========
let currentTournament = null;
let currentFee = 0;

function joinTournament(name, fee) {
    currentTournament = name;
    currentFee = fee;
    
    // Populate modal
    const nameInput = document.getElementById('modalTournamentName');
    const feeInput = document.getElementById('modalEntryFee');
    const uidInput = document.getElementById('playerUID');
    const ignInput = document.getElementById('playerIGN');
    
    if (nameInput) nameInput.value = name;
    if (feeInput) feeInput.value = '₹' + fee;
    if (uidInput) uidInput.value = AppState.user.uid || '';
    if (ignInput) ignInput.value = AppState.user.ign || '';
    
    openModal('joinModal');
    trackEvent('tournament_click', { name, fee });
}

function confirmJoin() {
    const uidInput = document.getElementById('playerUID');
    const ignInput = document.getElementById('playerIGN');
    
    const uid = uidInput ? uidInput.value.trim() : '';
    const ign = ignInput ? ignInput.value.trim() : '';

    // Validation
    if (!uid || !ign) {
        showToast('Please fill in all fields!', 'error');
        return;
    }

    if (uid.length < 6) {
        showToast('Invalid Free Fire UID! Must be at least 6 characters.', 'error');
        return;
    }

    if (AppState.coins < currentFee) {
        showToast('Insufficient coins! Please add funds to your wallet.', 'error');
        closeModal('joinModal');
        // PLACEHOLDER: Redirect to wallet/add funds
        // showAddFundsModal();
        return;
    }

    // Process join
    processTournamentJoin(uid, ign);
}

function processTournamentJoin(uid, ign) {
    // Deduct coins
    AppState.coins -= currentFee;
    updateCoinDisplay();

    // Save player info
    AppState.user.uid = uid;
    AppState.user.ign = ign;

    // Add to joined tournaments
    AppState.tournaments.push({
        name: currentTournament,
        fee: currentFee,
        joinedAt: new Date().toISOString(),
        roomId: null,
        password: null,
        status: 'registered'
    });

    showToast(`Successfully joined ${currentTournament}!`, 'success');
    closeModal('joinModal');
    trackEvent('tournament_joined', { 
        name: currentTournament, 
        fee: currentFee,
        uid 
    });

    // Simulate room ID generation (in production, this comes from server)
    setTimeout(() => {
        const roomId = generateRoomId();
        const password = generatePassword();
        
        showToast(`Room ID: ${roomId} | Pass: ${password}`, 'info');
        
        // PLACEHOLDER: Save room details to server
        // saveRoomDetails(currentTournament, roomId, password);
        
        // Add notification
        addNotification({
            title: 'Room Details Available',
            text: `${currentTournament} - Room: ${roomId}, Pass: ${password}`,
            type: 'info'
        });
    }, 1500);
}

function generateRoomId() {
    // PLACEHOLDER: In production, this comes from your backend API
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generatePassword() {
    // PLACEHOLDER: In production, this comes from your backend API
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// ========== MODAL SYSTEM ==========
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Focus first input if exists
    const firstInput = modal.querySelector('input:not([readonly])');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Close modal on overlay click
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
});

// ========== NOTIFICATIONS SYSTEM ==========
function showNotifications() {
    openModal('notificationModal');
    
    // Mark all as read
    document.querySelectorAll('.notification-dot').forEach(dot => {
        dot.style.display = 'none';
    });
    
    AppState.notifications.forEach(n => n.read = true);
    trackEvent('notifications_opened', { count: AppState.notifications.length });
}

function renderNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    container.innerHTML = AppState.notifications.map(notif => `
        <div class="notification-item ${notif.type}" style="margin-bottom: 12px;">
            <div class="notification-title">${notif.title}</div>
            <div class="notification-text">${notif.text}</div>
            <div class="notification-time">${notif.time}</div>
        </div>
    `).join('');
}

function addNotification(notification) {
    const newNotif = {
        id: Date.now(),
        ...notification,
        time: 'Just now',
        read: false
    };
    
    AppState.notifications.unshift(newNotif);
    renderNotifications();
    
    // Show dot on bell icon
    document.querySelectorAll('.notification-dot').forEach(dot => {
        dot.style.display = 'block';
    });
}

// ========== TOAST NOTIFICATION SYSTEM ==========
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    const colors = {
        success: 'var(--success)',
        error: 'var(--danger)',
        info: 'var(--secondary)',
        warning: 'var(--warning)'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas ${icons[type]}" style="color: ${colors[type]}; font-size: 18px;"></i>
        <span style="font-weight: 600; font-size: 14px;">${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        toast.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 300);
    }, duration);
}

// ========== COIN / WALLET MANAGEMENT ==========
function updateCoinDisplay() {
    const coinElement = document.getElementById('userCoins');
    if (coinElement) {
        coinElement.textContent = AppState.coins.toLocaleString();
    }
}

function addCoins(amount) {
    AppState.coins += amount;
    updateCoinDisplay();
    showToast(`+₹${amount.toLocaleString()} added to wallet!`, 'success');
    trackEvent('coins_added', { amount, balance: AppState.coins });
}

function deductCoins(amount) {
    if (AppState.coins < amount) {
        showToast('Insufficient balance!', 'error');
        return false;
    }
    
    AppState.coins -= amount;
    updateCoinDisplay();
    trackEvent('coins_deducted', { amount, balance: AppState.coins });
    return true;
}

// ========== SCROLL ANIMATIONS ==========
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll(
        '.tournament-card, .stat-card, .winner-card, .social-section'
    );
    
    animatedElements.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `all 0.5s ease-out ${index * 0.05}s`;
        observer.observe(card);
    });
}

// ==========
// ========== UTILITY FUNCTIONS & TRACKING ==========
function initCounters() {
    // Simple counter animation or initialization if needed
    console.log('Counters initialized');
}

function initPullToRefresh() {
    // Pull to refresh logic placeholder
}

function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                modal.classList.remove('active');
            });
            document.body.style.overflow = '';
        }
    });
}

function initServiceWorker() {
    if ('serviceWorker' in navigator) {
        // navigator.serviceWorker.register('/sw.js');
    }
}

function trackEvent(eventName, data) {
    // Analytics tracking placeholder
    console.log(`[Event Tracked]: ${eventName}`, data);
}