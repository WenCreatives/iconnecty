
// --- DATA & STATE ---
let userProfile = {
    id: null, // User's artist ID
    name: "Current User",
    username: "username",
    email: "user@example.com",
    phone: "0961234567",
    bio: "This is my bio. I love creating content and sharing it with the world!",
    followers: 0,
    following: 0,
    walletBalance: 10.00,
    uploads: [], // { id: 1, type: 'music' | 'video' }
    followedArtists: [],
    commentsDisabled: false,
};
// Dummy users for duplicate check simulation
let users = [
    { id: 0, username: 'testuser', email: 'test@example.com', phone: '1234567890' }
];
let musicData = [];
let artists = [
     { id: 1, name: 'Zambia Beats', followers: 1200, walletBalance: 50.00, bio: "Bringing you the best beats from Zambia.", pic: 'https://placehold.co/100x100/ff0050/ffffff?text=ZB' },
     { id: 2, name: 'Kitwe Vibes', followers: 800, walletBalance: 25.00, bio: "Vibes from the Copperbelt.", pic: 'https://placehold.co/100x100/00f2fe/000000?text=KV' }
];
let videos = [];
let notifications = [];
let countries = [];

const hateSpeechKeywords = ['hate', 'kill', 'stupid', 'idiot', 'ugly'];

let isLoggedIn = false;
let currentArtistId = null;
let currentScreen = 'feedScreen';
let unreadNotifications = 0;
let cacheSize = (Math.random() * (250 - 50) + 50).toFixed(2); // Random cache size
let previewTimeout;
let reelPreviewTimeout;
let reelObserver;
let currentlyPlaying = {
    button: null, audio: null, progress: null, timeDisplay: null, musicId: null
};

// --- DOM Elements ---
const screens = document.querySelectorAll('.screen');
const footerButtons = document.querySelectorAll('.footer-icon-btn');
const navbar = document.querySelector('.navbar');
const footerNav = document.querySelector('.footer-nav');
const profileBtn = document.getElementById('profileBtn');
const searchBtn = document.getElementById('searchBtn');
const searchModal = document.getElementById('searchModal');
const searchModalClose = document.getElementById('searchModalClose');
const mainSearchInput = document.getElementById('mainSearchInput');
const notificationBtn = document.getElementById('notificationBtn');
const notificationPanel = document.getElementById('notificationPanel');
const notificationCloseBtn = document.getElementById('notificationCloseBtn');
const notificationBadge = document.getElementById('notificationBadge');
const clearNotificationsBtn = document.getElementById('clearNotificationsBtn');
const notificationList = document.getElementById('notificationList');
const notificationSound = document.getElementById('notificationSound');
const musicSearchInput = document.getElementById('musicSearchInput');
const searchSuggestions = document.getElementById('searchSuggestions');
const homeMusicGrid = document.getElementById('homeMusicGrid');
const homeSearchInput = document.getElementById('homeSearchInput');
const homeContentGrid = document.getElementById('homeContentGrid');
const topEarnedList = document.getElementById('topEarnedList');
const musicList = document.getElementById('musicList');
const allMusicListContainer = document.getElementById('allMusicListContainer');
const createArtistAccountBtn = document.getElementById('createArtistAccountBtn');
const uploadVideoBtn = document.getElementById('uploadVideoBtn');
const artistSignupContainer = document.getElementById('artistSignupContainer');
const videoUploadContainer = document.getElementById('videoUploadContainer');
const toggleBackToMusic = document.getElementById('toggleBackToMusic');
const toggleBackFromVideo = document.getElementById('toggleBackFromVideo');
const artistSignupForm = document.getElementById('artistSignupForm');
const videoUploadForm = document.getElementById('videoUploadForm');
const userUploadsGrid = document.getElementById('userUploadsGrid');
const withdrawBtn = document.getElementById('withdrawBtn');
const withdrawalModal = document.getElementById('withdrawalModal');
const withdrawalForm = document.getElementById('withdrawalForm');
const cancelWithdrawal = document.getElementById('cancelWithdrawal');
const artistModal = document.getElementById('artistModal');
const closeArtistModal = document.getElementById('closeArtistModal');
const modalArtistName = document.getElementById('modalArtistName');
const modalArtistPic = document.getElementById('modalArtistPic');
const modalArtistFollowers = document.getElementById('modalArtistFollowers');
const modalFollowBtn = document.getElementById('modalFollowBtn');
const artistMusicList = document.getElementById('artistMusicList');
const artistVideosGrid = document.getElementById('artistVideosGrid');
const artistBio = document.getElementById('artistBio');
const artistModalTabs = document.querySelectorAll('.artist-modal-tab');
const artistTabContents = document.querySelectorAll('.artist-modal-tab-content');
const alertModal = document.getElementById('alertModal');
const alertMessage = document.getElementById('alertMessage');
const alertButtons = document.getElementById('alertButtons');
const audioPlayer = document.getElementById('player');
const reelsContainer = document.getElementById('reelsContainer');
const offlineMusicList = document.getElementById('offlineMusicList');
const bucketGrid = document.getElementById('bucketGrid');
// Report Modal
const reportModal = document.getElementById('reportModal');
const reportForm = document.getElementById('reportForm');
const reportModalClose = document.getElementById('reportModalClose');
const cancelReportBtn = document.getElementById('cancelReportBtn');
// Auth Modal
const authModal = document.getElementById('authModal');
const authModalClose = document.getElementById('authModalClose');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');
const forgotPasswordLink = document.querySelector('.forgot-password-link');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const showLoginFromForgot = document.getElementById('showLoginFromForgot');
// Comments Modal
const commentsModal = document.getElementById('commentsModal');
const commentsModalClose = document.getElementById('commentsModalClose');
const commentsList = document.getElementById('commentsList');
const commentInputForm = document.getElementById('commentInputForm');
const commentInput = document.getElementById('commentInput');
const tagSuggestions = document.getElementById('tagSuggestions');
// Profile DOM elements
const profilePicInput = document.getElementById('profilePicInput');
const profilePicImg = document.getElementById('profilePicImg');
const profileUsername = document.getElementById('profileUsername');
const profileHandle = document.getElementById('profileHandle');
const profilePostsCount = document.getElementById('profilePostsCount');
const profileFollowersCount = document.getElementById('profileFollowersCount');
const profileFollowingCount = document.getElementById('profileFollowingCount');
const profileWalletBalance = document.getElementById('profileWalletBalance');
const profileBioText = document.getElementById('profileBioText');
const editBioBtn = document.getElementById('editBioBtn');
const editBioContainer = document.getElementById('editBioContainer');
const bioTextarea = document.getElementById('bioTextarea');
const saveBioBtn = document.getElementById('saveBioBtn');
const profileMenuBtn = document.querySelector('.profile-menu-btn');
const profileContent = document.getElementById('profileContent');
const profilePicModal = document.getElementById('profilePicModal');
const zoomedProfilePic = document.getElementById('zoomedProfilePic');
const profilePicModalClose = document.getElementById('profilePicModalClose');

// --- Settings DOM Elements ---
const settingsContainer = document.getElementById('settingsContainer');
const settingsMenu = document.getElementById('settingsMenu');
const settingsBackBtn = document.getElementById('settingsBackBtn');
const cacheValue = document.getElementById('cacheValue');
const manageAccountScreen = document.getElementById('manageAccountScreen');
const contentPrefsScreen = document.getElementById('contentPrefsScreen');
const termsScreen = document.getElementById('termsScreen');
const usernameInput = document.getElementById('usernameInput');
const saveUsernameBtn = document.getElementById('saveUsernameBtn');
const phoneInput = document.getElementById('phoneInput');
const savePhoneBtn = document.getElementById('savePhoneBtn');
const userEmail = document.getElementById('userEmail');
const deleteAccountBtn = document.getElementById('deleteAccountBtn');
const countryList = document.getElementById('countryList');
const countrySearchInput = document.getElementById('countrySearchInput');
const commentToggle = document.getElementById('commentToggle');


// --- INITIALIZATION ---
async function initApp() {
    cacheValue.textContent = `${cacheSize} MB`;
    await fetchCountries();
    renderAll();
    setupEventListeners();
    setupReelObserver();
    
    // Hide splash screen after a delay
    setTimeout(() => {
        const splash = document.getElementById('splashScreen');
        if (splash) {
            splash.style.opacity = '0';
            // Use another timeout to set display to none after transition ends
            setTimeout(() => {
                splash.style.display = 'none';
            }, 500); 
        }
    }, 2000); // 2-second splash screen
}

function renderAll() {
    renderHomeMusicGrid();
    renderTopEarned();
    renderMusicList();
    renderUserProfile();
    updateNotificationBadge();
    renderNotifications();
    renderCountries();
    // Initial render of reels, but observer will handle playing
    if(currentScreen === 'reelsScreen') renderReels();
}

async function fetchCountries() {
    try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        countries = data.map(c => ({ name: c.name.common, flag: c.flags.svg })).sort((a,b) => a.name.localeCompare(b.name));
    } catch (error) {
        console.error("Failed to fetch countries:", error);
        countries = [{name: 'Zambia', flag: ''}]; // Fallback
    }
}

// --- EVENT LISTENERS SETUP ---
function setupEventListeners() {
    // Footer navigation
    footerButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const screenId = button.dataset.screen;
            
            if (screenId === 'profileScreen') {
                if (isLoggedIn) {
                    switchScreen(screenId);
                    footerButtons.forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                } else {
                    showAlert("You must create an account to view your profile.");
                    authModal.style.display = 'flex';
                }
            } else {
                switchScreen(screenId);
                footerButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            }
        });
    });
    
    // Profile picture upload
    profilePicInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            profilePicImg.src = URL.createObjectURL(file);
        }
    });

    // Profile Picture Zoom
    profilePicImg.addEventListener('click', () => {
        if(profilePicImg.src && !profilePicImg.src.includes('placehold.co')) {
            zoomedProfilePic.src = profilePicImg.src;
            profilePicModal.style.display = 'flex';
        }
    });
    profilePicModalClose.addEventListener('click', () => profilePicModal.style.display = 'none');
    profilePicModal.addEventListener('click', (e) => {
        if (e.target === profilePicModal) {
            profilePicModal.style.display = 'none';
        }
    });


    // Home screen search
    homeSearchInput.addEventListener('input', handleHomeSearch);

    // Prevent video download via context menu
    document.body.addEventListener('contextmenu', e => {
        if (e.target.tagName === 'VIDEO') {
            e.preventDefault();
        }
    });

    // Search
    searchBtn.addEventListener('click', () => searchModal.classList.add('active'));
    searchModalClose.addEventListener('click', () => searchModal.classList.remove('active'));
    mainSearchInput.addEventListener('input', handleMainSearch);
    
    // Share button listener (using event delegation)
    document.body.addEventListener('click', handleShare);

    // Notifications
    notificationBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.body.classList.add('notification-view-active');
    });
    notificationCloseBtn.addEventListener('click', () => {
         document.body.classList.remove('notification-view-active');
    });
    clearNotificationsBtn.addEventListener('click', () => {
        notifications = []; unreadNotifications = 0;
        updateNotificationBadge(); renderNotifications();
    });
    
    // Auth Modal
    authModal.addEventListener('click', (e) => { if (e.target === authModal) authModal.style.display = 'none'; });
    authModalClose.addEventListener('click', () => authModal.style.display = 'none');
    showSignup.addEventListener('click', () => {
        loginForm.style.display = 'none';
        signupForm.style.display = 'flex';
        forgotPasswordForm.style.display = 'none';
    });
    showLogin.addEventListener('click', () => {
        signupForm.style.display = 'none';
        loginForm.style.display = 'flex';
        forgotPasswordForm.style.display = 'none';
    });
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignUp);
    
    // Add listeners to ALL password toggle icons
    document.querySelectorAll('.password-toggle-icon').forEach(icon => {
         icon.addEventListener('click', togglePasswordVisibility);
    });
    
    // Password Reset
    forgotPasswordLink.addEventListener('click', () => {
        loginForm.style.display = 'none';
        signupForm.style.display = 'none';
        forgotPasswordForm.style.display = 'flex';
    });
    showLoginFromForgot.addEventListener('click', () => {
        forgotPasswordForm.style.display = 'none';
        loginForm.style.display = 'flex';
    });
    forgotPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('resetEmail').value;
        if (email) {
            showAlert(`A password reset code has been sent to ${email}.`);
            forgotPasswordForm.style.display = 'none';
            loginForm.style.display = 'flex';
        }
    });
    
    // Profile Settings Menu
    profileMenuBtn.addEventListener('click', () => {
        profileContent.style.display = 'none';
        settingsMenu.classList.add('active');
        navbar.style.display = 'none';
        footerNav.style.display = 'none';
    });

    settingsBackBtn.addEventListener('click', () => {
        settingsMenu.classList.remove('active');
        profileContent.style.display = 'block';
        navbar.style.display = 'flex';
        footerNav.style.display = 'flex';
    });
    
    document.querySelectorAll('.settings-screen .back-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const targetScreenId = e.currentTarget.dataset.target;
            e.currentTarget.closest('.settings-screen').classList.remove('active');
            document.getElementById(targetScreenId).classList.add('active');
        });
    });


    document.querySelectorAll('.settings-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const action = e.currentTarget.dataset.action;

            switch (action) {
                case 'manage-account':
                    settingsMenu.classList.remove('active');
                    manageAccountScreen.classList.add('active');
                    usernameInput.value = userProfile.name;
                    phoneInput.value = userProfile.phone;
                    userEmail.textContent = userProfile.email;
                    commentToggle.checked = userProfile.commentsDisabled;
                    break;
                case 'content-prefs':
                    settingsMenu.classList.remove('active');
                    contentPrefsScreen.classList.add('active');
                    break;
                case 'terms':
                    settingsMenu.classList.remove('active');
                    termsScreen.classList.add('active');
                    break;
                case 'clear-cache':
                    showConfirm('Are you sure you want to clear the cache? This action cannot be undone.', () => {
                        cacheSize = 0;
                        cacheValue.textContent = `${cacheSize} MB`;
                        showAlert('Cache has been cleared.');
                    });
                    break;
                
                case 'logout':
                    showConfirm('Are you sure you want to log out?', () => {
                        isLoggedIn = false;
                        switchScreen('feedScreen');
                        footerButtons.forEach(btn => btn.classList.remove('active'));
                        document.querySelector('.footer-icon-btn[data-screen="feedScreen"]').classList.add('active');
                        settingsMenu.classList.remove('active');
                        profileContent.style.display = 'block';
                        navbar.style.display = 'flex';
                        footerNav.style.display = 'flex';
                        showAlert('You have been logged out.');
                    });
                    break;
            }
        });
    });
    
    // Manage Account Listeners
    saveUsernameBtn.addEventListener('click', () => {
        const newName = usernameInput.value.trim();
        if (newName) {
            userProfile.name = newName;
            
            const userAsArtist = artists.find(a => a.id === userProfile.id);
            if (userAsArtist) {
                userAsArtist.name = newName;
            }
            
            renderAll(); 
            showAlert('Username updated successfully!');
        } else {
            showAlert('Username cannot be empty.');
        }
    });
    
    savePhoneBtn.addEventListener('click', () => {
        const newPhone = phoneInput.value.trim();
        if (newPhone && newPhone.length === 10 && /^\d+$/.test(newPhone)) {
            userProfile.phone = newPhone;
            showAlert('Phone number updated successfully!');
        } else {
            showAlert('Please enter a valid 10-digit phone number.');
        }
    });

    commentToggle.addEventListener('change', (e) => {
        userProfile.commentsDisabled = e.target.checked;
        userProfile.uploads.forEach(upload => {
            if (upload.type === 'video') {
                const videoToUpdate = videos.find(v => v.id === upload.id);
                if (videoToUpdate) {
                    videoToUpdate.commentsDisabled = userProfile.commentsDisabled;
                }
            }
        });
        showAlert(`Comment settings updated. This will apply to all your future and existing videos.`);
    });

    deleteAccountBtn.addEventListener('click', () => {
        showConfirm(`Are you sure you want to delete your account associated with ${userProfile.email}? This action is irreversible.`, () => {
            isLoggedIn = false;
            userProfile = { name: "User", username: "username", email: "", phone: "", followers: 0, following: 0, uploads: [] };
            switchScreen('feedScreen');
            footerButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelector('.footer-icon-btn[data-screen="feedScreen"]').classList.add('active');
            settingsMenu.classList.remove('active');
            manageAccountScreen.classList.remove('active');
            profileContent.style.display = 'block';
            navbar.style.display = 'flex';
            footerNav.style.display = 'flex';
            showAlert('Your account has been deleted.');
        });
    });

    // Content Preferences Listener
    countrySearchInput.addEventListener('input', renderCountries);

    // Bio Editing
    editBioBtn.addEventListener('click', showBioEditor);
    saveBioBtn.addEventListener('click', saveBio);

    // Music search
    musicSearchInput.addEventListener('input', handleSearchInput);
    
    // Toggle forms and upload
    createArtistAccountBtn.addEventListener('click', () => {
        if (!isLoggedIn) {
            showAlert("Please create an account to upload content.");
            authModal.style.display = 'flex';
            return;
        }
        toggleForms('artist');
    });
    uploadVideoBtn.addEventListener('click', () => {
        if (!isLoggedIn) {
            showAlert("Please create an account to upload content.");
            authModal.style.display = 'flex';
            return;
        }
        toggleForms('video');
    });
    toggleBackToMusic.addEventListener('click', () => toggleForms('music'));
    toggleBackFromVideo.addEventListener('click', () => toggleForms('music'));

    // Form submissions
    artistSignupForm.addEventListener('submit', handleMusicUpload);
    videoUploadForm.addEventListener('submit', handleVideoUpload);
    
    // Withdrawal
    withdrawalModal.addEventListener('click', (e) => { if (e.target === withdrawalModal) withdrawalModal.style.display = 'none'; });
    withdrawBtn.addEventListener('click', () => withdrawalModal.style.display = 'flex');
    cancelWithdrawal.addEventListener('click', () => withdrawalModal.style.display = 'none');
    withdrawalForm.addEventListener('submit', handleWithdrawal);
    
    // Artist modal
    closeArtistModal.addEventListener('click', () => artistModal.style.display = 'none');
    modalFollowBtn.addEventListener('click', toggleFollowArtist);
    artistModalTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            artistModalTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            artistTabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}Tab`) content.classList.add('active');
            });
        });
    });
    artistModal.addEventListener('click', (e) => { if (e.target === artistModal) artistModal.style.display = 'none'; });
    
    // Audio player
    audioPlayer.addEventListener('timeupdate', updateProgress);
    audioPlayer.addEventListener('ended', onSongEnd);
    audioPlayer.addEventListener('pause', onSongPause);

    // Comments Modal
    commentsModalClose.addEventListener('click', closeCommentsModal);
    commentsModal.addEventListener('click', (e) => { if(e.target === commentsModal) closeCommentsModal(); });
    commentInputForm.addEventListener('submit', handlePostComment);
    commentInput.addEventListener('input', handleTaggingInput);
    commentsList.addEventListener('click', handleDeleteComment); // Event delegation for delete
    
    // Report Modal
    reportForm.addEventListener('submit', handleReportSubmit);
    reportModalClose.addEventListener('click', () => reportModal.style.display = 'none');
    cancelReportBtn.addEventListener('click', () => reportModal.style.display = 'none');
}

function toggleForms(formToShow) {
    const containers = { 
        music: document.getElementById('allMusicListContainer').parentElement, 
        artist: artistSignupContainer, 
        video: videoUploadContainer 
    };
    Object.values(containers).forEach(c => c.style.display = 'none');
    if (containers[formToShow]) containers[formToShow].style.display = 'block';
}

// --- SCREEN MANAGEMENT ---
function switchScreen(screenId) {
    // Pause any playing media before switching
    document.querySelectorAll('video, audio').forEach(media => media.pause());
    closeCommentsModal();

    screens.forEach(screen => {
        screen.classList.remove('active');
        if (screen.id === screenId) {
            screen.classList.add('active');
            currentScreen = screenId;
        }
    });

    if (screenId === 'reelsScreen') {
        renderReels(); 
    } else if (screenId === 'offlineMusicScreen') {
        renderOfflineMusic();
    } else if (screenId === 'profileScreen') {
        renderUserProfile();
    } else if (screenId === 'bucketScreen') {
        renderBucketScreen();
    }
}

// --- RENDER FUNCTIONS ---
function renderCountries() {
    const query = countrySearchInput.value.toLowerCase();
    const filteredCountries = countries.filter(c => c.name.toLowerCase().includes(query));
    
    countryList.innerHTML = '';
    filteredCountries.forEach(country => {
        const item = document.createElement('div');
        item.className = 'country-item';
        item.innerHTML = `
            <span>
                <img src="${country.flag}" width="24" style="margin-right: 10px; border-radius: 3px;" alt="${country.name} flag" loading="lazy">
                ${country.name}
            </span>
            <input type="checkbox">
        `;
        countryList.appendChild(item);
    });
}

function createMusicItemHTML(music, artist) {
    const isExpired = music.purchaseDate && (Date.now() - music.purchaseDate) / (1000 * 60 * 60 * 24) > 30;
    let buttonHTML = '';
    if (music.purchased && !isExpired) {
        buttonHTML = '<button class="purchase-btn purchased" disabled>Purchased</button>';
    } else if (music.purchased && isExpired) {
        buttonHTML = `<button class="renew-btn" data-music-id="${music.id}">Renew for K1</button>`;
    } else {
         buttonHTML = `<button class="purchase-btn" data-music-id="${music.id}">Purchase for K1</button>`;
    }

    return `
        <img src="${music.cover}" alt="${music.title}" class="music-item-cover">
        <div class="music-details">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${music.title}</h3>
                <i class="fas fa-share action-icon share-btn" data-type="music" data-id="${music.id}" style="font-size: 18px; cursor: pointer; flex-shrink: 0; margin-left: 10px;"></i>
            </div>
            <p class="artist-name" data-artist-id="${artist.id}">${artist.name} • ${music.genre}</p>
            <div class="music-plays">${formatNumber(music.plays)} plays</div>
            <div class="audio-player">
                <div class="audio-controls">
                    <button class="music-play-btn" data-music-id="${music.id}"><i class="fas fa-play"></i></button>
                    <div class="audio-progress">
                        <div class="audio-progress-filled"></div>
                    </div>
                    <div class="audio-time">0:00 / ${formatTime(music.duration)}</div>
                </div>
                ${buttonHTML}
            </div>
        </div>`;
}

function setupMusicItemEventListeners(musicItem) {
    musicItem.querySelector('.artist-name').addEventListener('click', (e) => { e.stopPropagation(); openArtistModal(e.target.dataset.artistId); });
    musicItem.querySelector('.music-play-btn').addEventListener('click', handlePlayPause);
    const purchaseBtn = musicItem.querySelector('.purchase-btn');
    if (purchaseBtn) purchaseBtn.addEventListener('click', handlePurchase);
    const renewBtn = musicItem.querySelector('.renew-btn');
    if (renewBtn) renewBtn.addEventListener('click', handlePurchase);
}

function renderHomeMusicGrid() {
    const grid = document.getElementById('homeMusicGrid');
    if (!grid) return; 
    grid.innerHTML = musicData.length === 0 ? '<p>No music yet. Be the first to upload!</p>' : '';
    musicData.forEach(music => {
        const artist = artists.find(a => a.id === music.artistId);
        if(!artist) return;
        const musicItem = document.createElement('div');
        musicItem.className = 'music-grid-item';
        musicItem.innerHTML = `
            <img src="${music.cover}" alt="${music.title}" class="music-grid-cover">
            <div class="music-grid-info">
                <div class="music-grid-title">${music.title}</div>
                <div class="music-grid-artist">${artist.name}</div>
            </div>
            <div class="music-grid-plays">${formatNumber(music.plays)} plays</div>
        `;
        grid.appendChild(musicItem);
        musicItem.addEventListener('click', () => openArtistModal(artist.id));
    });
}

function renderTopEarned() {
    const sortedMusic = [...musicData].sort((a, b) => b.earnings - a.earnings);
    topEarnedList.innerHTML = sortedMusic.length === 0 ? '<p>No songs are trending yet.</p>' : '';
    sortedMusic.slice(0, 5).forEach(music => {
        const artist = artists.find(a => a.id === music.artistId);
        if(!artist) return;
        const item = document.createElement('div');
        item.className = 'top-earned-item';
        item.innerHTML = `<img src="${music.cover}" alt="${music.title}"><div class="top-earned-info"><h4>${music.title}</h4><p>${artist.name}</p></div><div class="earned-amount">K ${music.earnings.toFixed(2)}</div>`;
        topEarnedList.appendChild(item);
    });
}

function renderMusicList() {
    allMusicListContainer.innerHTML = musicData.length === 0 ? '<p>Upload music to see it here.</p>' : '';
    musicData.forEach(music => {
        const artist = artists.find(a => a.id === music.artistId);
        if(!artist) return;
        const musicItem = document.createElement('div');
        musicItem.className = 'music-item';
        musicItem.dataset.musicId = music.id;
        musicItem.innerHTML = createMusicItemHTML(music, artist);
        allMusicListContainer.appendChild(musicItem);
        setupMusicItemEventListeners(musicItem);
    });
}

function renderUserProfile() {
    profileUsername.textContent = userProfile.name;
    profileHandle.textContent = `@${userProfile.username}`;
    profileBioText.textContent = userProfile.bio;
    profilePostsCount.textContent = userProfile.uploads.length;
    profileFollowersCount.textContent = formatNumber(userProfile.followers);
    profileFollowingCount.textContent = formatNumber(userProfile.following);
    profileWalletBalance.textContent = `K ${userProfile.walletBalance.toFixed(2)}`;
    
    userUploadsGrid.innerHTML = ''; // Removed placeholder text
    userProfile.uploads.forEach(upload => {
        let item, contentItem;
        if (upload.type === 'music') {
            item = musicData.find(m => m.id === upload.id);
            if (!item) return;
            contentItem = document.createElement('div');
            contentItem.className = 'profile-post-item';
            contentItem.innerHTML = `<img src="${item.cover}" alt="${item.title}">
                                     <div class="post-overlay-info"><div class="stats-info"><i class="fas fa-play"></i> ${formatNumber(item.plays)}</div></div>
                                     <button class="delete-post-btn" data-id="${item.id}" data-type="music"><i class="fas fa-trash-alt"></i></button>`;
        } else if (upload.type === 'video') {
            item = videos.find(v => v.id === upload.id);
            if (!item) return;
            contentItem = document.createElement('div');
            contentItem.className = 'profile-post-item';
            contentItem.innerHTML = `<video src="${item.file}" muted loop controlslist="nodownload" preload="metadata"></video>
                                     <div class="post-overlay-info"><div class="stats-info"><i class="fas fa-eye"></i> ${formatNumber(item.views)}</div></div>
                                     <button class="delete-post-btn" data-id="${item.id}" data-type="video"><i class="fas fa-trash-alt"></i></button>`;
        }
         if(contentItem) userUploadsGrid.appendChild(contentItem);
    });

    document.querySelectorAll('.delete-post-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            const type = e.currentTarget.dataset.type;
            showConfirm(`Are you sure you want to delete this ${type}?`, () => handleDeleteContent(id, type));
        });
    });
}

function renderOfflineMusic() {
    const purchasedMusic = musicData.filter(m => m.purchased);
    offlineMusicList.innerHTML = purchasedMusic.length === 0 ? '<p>You have not purchased any music. Purchased music will appear here.</p>' : '';
    purchasedMusic.forEach(music => {
         const artist = artists.find(a => a.id === music.artistId);
        if(!artist) return;
        const musicItem = document.createElement('div');
        musicItem.className = 'music-item';
        musicItem.dataset.musicId = music.id;
        musicItem.innerHTML = createMusicItemHTML(music, artist);
        offlineMusicList.appendChild(musicItem);
        setupMusicItemEventListeners(musicItem);
    });
}

function renderBucketScreen() {
    const paidVideos = videos.filter(v => v.isPaid);
    bucketGrid.innerHTML = '';
    if (paidVideos.length === 0) {
        bucketGrid.innerHTML = '<p style="text-align: center; color: #777; padding: 20px;">No paid content available right now.</p>';
        return;
    }

    paidVideos.forEach(video => {
        const artist = artists.find(a => a.id === video.artistId);
        if (!artist) return;

        const contentItem = document.createElement('div');
        contentItem.className = 'profile-post-item';
        contentItem.innerHTML = `
            <video src="${video.file}" muted loop controlslist="nodownload" preload="metadata"></video>
            <div class="post-overlay-info">
                <div class="uploader-info">
                    <img src="${artist.pic}" alt="${artist.name}">
                    <span>${artist.name}</span>
                </div>
                 <div class="stats-info"><i class="fas fa-dollar-sign"></i> K${video.price.toFixed(2)}</div>
            </div>
        `;
        contentItem.addEventListener('click', () => {
            const videoIndex = videos.findIndex(v => v.id === video.id);
            if (videoIndex > -1) {
                const [clickedVideo] = videos.splice(videoIndex, 1);
                videos.unshift(clickedVideo);
                
                switchScreen('reelsScreen');
                
                footerButtons.forEach(btn => btn.classList.remove('active'));
                document.querySelector('.footer-icon-btn[data-screen="reelsScreen"]').classList.add('active');
            }
        });
        bucketGrid.appendChild(contentItem);
    });
}


function renderReels() { 
    reelsContainer.innerHTML = '';
    if (reelObserver) reelObserver.disconnect(); // Disconnect old observer

    if (videos.length === 0) {
         reelsContainer.innerHTML = `<div style="display: flex; justify-content: center; align-items: center; height: 100%; text-align: center; color: #777; flex-direction: column; padding: 20px;">
                                        <i class="fas fa-film" style="font-size: 4em; margin-bottom: 20px;"></i>
                                        <h3>No Reels Yet</h3>
                                        <p>Upload a video from the Music screen to see it here.</p>
                                     </div>`;
         return;
    }

    videos.forEach(video => {
        const artist = artists.find(a => a.id === video.artistId) || { name: 'Unknown Artist' };
        const reelItem = document.createElement('div');
        reelItem.className = 'reel-item';
        reelItem.dataset.videoId = video.id;

        let commentButtonHTML = video.commentsDisabled
            ? `<div class="reel-action-btn" style="opacity: 0.6; cursor: default;"><i class="fas fa-comment-slash"></i><span>${video.comments.length}</span></div>`
            : `<button class="reel-action-btn comment-btn" data-video-id="${video.id}"><i class="fas fa-comment"></i><span>${video.comments.length}</span></button>`;

        const likeBtnHTML = `
            <button class="reel-action-btn like-btn" data-video-id="${video.id}">
                <i class="fas fa-heart ${video.liked ? 'liked' : ''}"></i>
                <span>${formatNumber(video.likes)}</span>
            </button>`;

        reelItem.innerHTML = `
            <video class="reel-video" src="${video.file}" loop playsinline controlslist="nodownload" preload="metadata"></video>
            <i class="fas fa-volume-up reel-sound-icon"></i>
            <i class="fas fa-heart like-animation"></i>
            <div class="reel-overlay">
                <div class="reel-info">
                     <h3>${video.title}</h3>
                     <p>@${artist.name}</p>
                </div>
                <div class="reel-actions">
                    ${likeBtnHTML}
                    ${commentButtonHTML}
                    <button class="reel-action-btn report-btn" data-video-id="${video.id}"><i class="fas fa-flag"></i><span>Report</span></button>
                    <button class="reel-action-btn share-btn" data-type="video" data-id="${video.id}"><i class="fas fa-share"></i><span>Share</span></button>
                </div>
            </div>
        `;
        reelsContainer.appendChild(reelItem);
    });
    setupReelEventListeners();
    setupReelObserver();
}

function setupReelEventListeners() {
    document.querySelectorAll('.reel-video').forEach(videoEl => {
        videoEl.addEventListener('play', handleReelPlay);
        videoEl.addEventListener('pause', handleReelPause);
        videoEl.addEventListener('click', toggleMute);
    });

    document.querySelectorAll('.like-btn').forEach(button => {
        button.addEventListener('click', handleReelLike);
    });

    document.querySelectorAll('.comment-btn').forEach(button => {
         button.addEventListener('click', (e) => {
            const videoId = e.currentTarget.dataset.videoId;
            openCommentsModal(videoId);
         });
    });

    document.querySelectorAll('.report-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const videoId = e.currentTarget.dataset.videoId;
            openReportModal(videoId);
        });
    });
}

function setupReelObserver() {
    const options = { root: reelsContainer, threshold: 0.8 };
    reelObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            const video = entry.target.querySelector('.reel-video');
            const videoId = parseInt(entry.target.dataset.videoId);
            const videoData = videos.find(v => v.id === videoId);

            if (entry.isIntersecting) {
                if (videoData && !videoData.viewedInSession) {
                    videoData.views++;
                    videoData.viewedInSession = true; 
                }
                video.play().catch(e => console.log("Autoplay was prevented."));
            } else {
                video.pause();
            }
        });
    }, options);

    document.querySelectorAll('.reel-item').forEach(item => {
        reelObserver.observe(item);
    });
}

// --- HANDLERS ---
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    // In a real app, you would verify password here
    const user = users.find(u => u.email === email);
    if(user) {
        isLoggedIn = true;
        userProfile.name = user.username;
        userProfile.username = user.username.toLowerCase().replace(/\s/g, '');
        userProfile.email = user.email;
        userProfile.phone = user.phone;
        
        const userAsArtist = artists.find(a => a.name.toLowerCase() === user.username.toLowerCase());
        if(userAsArtist) {
            userProfile.id = userAsArtist.id;
        }

        authModal.style.display = 'none';
        loginForm.reset();
        renderUserProfile();
        showAlert('Login successful!');
        switchScreen('profileScreen');
        footerButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector('.footer-icon-btn[data-screen="profileScreen"]').classList.add('active');
    } else {
        showAlert("No account found with that email.");
    }
}

function handleSignUp(e) {
    e.preventDefault();
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const phone = document.getElementById('signupPhone').value.trim();

    if (!username) { showAlert('Please enter a username.'); return; }
    if (!email || !phone) { showAlert('Please enter both email and phone number.'); return; }

    const emailExists = users.some(user => user.email === email);
    const phoneExists = users.some(user => user.phone === phone);
    const usernameExists = artists.some(a => a.name.toLowerCase() === username.toLowerCase());

    if (emailExists) { showAlert('This email address is already registered.'); return; }
    if (phoneExists) { showAlert('This phone number is already registered.'); return; }
    if (usernameExists) { showAlert('This username is already taken. Please choose another.'); return; }


    isLoggedIn = true;
    
    const newArtist = {
         id: artists.length + 1, name: username, followers: 0, walletBalance: 0.00, bio: "New creator on iConnect!", pic: 'https://placehold.co/100x100/121212/ffffff?text=' + username.charAt(0).toUpperCase()
    };
    artists.push(newArtist);

    userProfile.id = newArtist.id; 
    userProfile.name = username;
    userProfile.email = email;
    userProfile.phone = phone;
    userProfile.username = username.toLowerCase().replace(/\s/g, ''); 
    users.push({ id: users.length, username, email, phone });
    
    authModal.style.display = 'none';
    signupForm.reset();
    renderUserProfile(); 
    showAlert(`Sign up successful! Welcome, ${username}`);
    switchScreen('profileScreen');
    footerButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector('.footer-icon-btn[data-screen="profileScreen"]').classList.add('active');
}

function handleMusicUpload(e) {
    e.preventDefault();
    const artistName = userProfile.name;
    const musicTitle = document.getElementById('musicTitle').value.trim();
    const musicGenre = document.getElementById('musicGenre').value.trim();
    const coverImage = document.getElementById('musicCoverImage').files[0];
    const musicFile = document.getElementById('musicFile').files[0];
    const allowRepost = document.getElementById('musicAllowRepostToggle').checked;

    if (!musicTitle || !musicGenre || !coverImage || !musicFile) {
        showAlert('Please fill in all fields and select files.'); return;
    }
    
    simulateUpload(artistSignupForm, () => {
        let artist = artists.find(a => a.id === userProfile.id);
        if (!artist) { 
            artist = { id: artists.length + 1, name: artistName, followers: 0, walletBalance: 0.00, bio: "New artist on iConnect", pic: URL.createObjectURL(coverImage) };
            artists.push(artist);
            userProfile.id = artist.id;
        }
        
        const newMusic = {
            id: musicData.length + 1, title: musicTitle, artistId: artist.id,
            cover: URL.createObjectURL(coverImage), file: URL.createObjectURL(musicFile),
            plays: 0, earnings: 0, genre: musicGenre, duration: 210, 
            purchased: false, purchaseDate: null,
            allowRepost: allowRepost
        };
        musicData.unshift(newMusic);
        userProfile.uploads.push({ id: newMusic.id, type: 'music' });
        
        showAlert(`"${musicTitle}" by ${artistName} uploaded successfully!`);
        addNotification(`${artistName} uploaded a new song: ${musicTitle}`);
        artistSignupForm.reset();
        toggleForms('music');
        renderAll();
    });
}

function handleDeleteContent(id, type) {
    id = parseInt(id);
    if(type === 'music') {
        musicData = musicData.filter(item => item.id !== id);
    } else if (type === 'video') {
        videos = videos.filter(item => item.id !== id);
    }
    userProfile.uploads = userProfile.uploads.filter(item => item.id !== id || item.type !== type);
    showAlert(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully.`);
    renderAll();
}

function handleVideoUpload(e) {
    e.preventDefault();
    const artistName = userProfile.name;
    const title = document.getElementById('videoTitle').value.trim();
    const description = document.getElementById('videoDescription').value.trim();
    const file = document.getElementById('videoFile').files[0];
    const isPaid = document.getElementById('videoPaidToggle').checked;
    const allowRepost = document.getElementById('videoAllowRepostToggle').checked;
    
    if (!title || !file) {
        showAlert('Please provide a title and a video file.');
        return;
    }
    
    simulateUpload(videoUploadForm, () => {
        let artist = artists.find(a => a.id === userProfile.id);
        if (!artist) {
             artist = { id: artists.length + 1, name: artistName, followers: 0, walletBalance: 0.00, bio: "New creator on iConnect", pic: 'https://placehold.co/100x100/121212/ffffff?text=Creator' };
            artists.push(artist);
            userProfile.id = artist.id;
        }

        const newVideo = {
            id: videos.length + 1,
            artistId: artist.id,
            artist: artist.name,
            title: title,
            description: description,
            file: URL.createObjectURL(file),
            price: 2.00,
            isPaid: isPaid,
            purchased: false,
            commentsDisabled: userProfile.commentsDisabled,
            likes: 0,
            liked: false,
            views: 0,
            comments: [],
            allowRepost: allowRepost
        };
        videos.unshift(newVideo);
        userProfile.uploads.push({ id: newVideo.id, type: 'video' });
        
        showAlert(`Video "${title}" uploaded successfully!`);
        addNotification(`${artist.name} uploaded a new video: ${title}`);
        videoUploadForm.reset();
        toggleForms('music');
        renderUserProfile(); 
    });
}

function handleWithdrawal(e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('withdrawalAmount').value);
    if (isNaN(amount) || amount <= 0) {
        showAlert("Please enter a valid amount.");
        return;
    }
    if (amount > userProfile.walletBalance) {
        showAlert("Withdrawal amount cannot exceed your wallet balance.");
        return;
    }
     if (amount < 10) {
        showAlert("Minimum withdrawal amount is K10.");
        return;
    }

    showConfirm(`Confirm withdrawal of K${amount.toFixed(2)}?`, () => {
        userProfile.walletBalance -= amount;
        withdrawalModal.style.display = 'none';
        withdrawalForm.reset();
        renderUserProfile();
        showAlert("Withdrawal request submitted successfully! Funds will be processed shortly.");
    });
}

function handlePlayPause(e) {
    const button = e.currentTarget;
    const musicId = parseInt(button.dataset.musicId);
    const music = musicData.find(m => m.id === musicId);
    const musicItem = button.closest('.music-item');
    if (!music) return;

    const isExpired = music.purchaseDate && (Date.now() - music.purchaseDate) / (1000 * 60 * 60 * 24) > 30;
    if (isExpired) { showAlert('Your access to this song has expired. Please renew.'); return; }
    
    const isPlayingThis = currentlyPlaying.musicId === music.id && !audioPlayer.paused;
    if (currentlyPlaying.button && !isPlayingThis) { audioPlayer.pause(); }

    if (isPlayingThis) {
        audioPlayer.pause();
    } else {
        if (currentlyPlaying.musicId !== music.id) {
            audioPlayer.src = music.file;
            music.plays++; 
            renderAll(); 
        }
        audioPlayer.play().catch(err => console.error("Playback failed", err));
        currentlyPlaying = {
            button: button, progress: musicItem.querySelector('.audio-progress-filled'),
            timeDisplay: musicItem.querySelector('.audio-time'), musicId: music.id
        };
        button.innerHTML = '<i class="fas fa-pause"></i>';
        
        clearTimeout(previewTimeout);
        if (!music.purchased) {
            previewTimeout = setTimeout(() => {
                audioPlayer.pause();
                showAlert(`Preview ended. Purchase for K1 to listen to the full song.`);
            }, 18000);
        }
    }
}

function onSongPause() {
    if (currentlyPlaying.button) { currentlyPlaying.button.innerHTML = '<i class="fas fa-play"></i>'; }
    clearTimeout(previewTimeout);
}
function onSongEnd() {
    onSongPause();
    if (currentlyPlaying.progress) currentlyPlaying.progress.style.width = '0%';
}
function updateProgress() {
    if (!audioPlayer.duration || !currentlyPlaying.progress) return;
    const progressPercent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    currentlyPlaying.progress.style.width = `${progressPercent}%`;
    const music = musicData.find(m => m.id === currentlyPlaying.musicId);
    if(music) currentlyPlaying.timeDisplay.textContent = `${formatTime(audioPlayer.currentTime)} / ${formatTime(music.duration)}`;
}

function handlePurchase(e) {
    const musicId = parseInt(e.currentTarget.dataset.musicId);
    const music = musicData.find(m => m.id === musicId);
    const artist = artists.find(a => a.id === music.artistId);

    if (music && artist) {
         if (userProfile.walletBalance < 1) {
            showAlert("Insufficient funds to purchase music.");
            return;
        }
        showConfirm(`Purchase access to "${music.title}" for K1? This will be valid for 30 days.`, () => {
            userProfile.walletBalance -= 1;
            music.purchased = true;
            music.purchaseDate = Date.now();
            artist.walletBalance += 0.50;
            music.earnings += 0.50;
            showAlert(`You have purchased "${music.title}"! You can now listen to the full song.`);
            addNotification(`You paid K1 for "${music.title}". The artist received K0.50.`);
            renderAll();
            renderOfflineMusic();
        });
    }
}

function handleReelPlay(e) {
    clearTimeout(reelPreviewTimeout);
    const videoEl = e.target;
    const reelItem = videoEl.closest('.reel-item');
    const videoId = parseInt(reelItem.dataset.videoId);
    const videoData = videos.find(v => v.id === videoId);

    if (!videoData) return;

    if (videoData.isPaid && !videoData.purchased) {
        reelPreviewTimeout = setTimeout(() => {
            videoEl.pause();
            const existingOverlay = reelItem.querySelector('.video-payment-overlay');
            if (!existingOverlay) {
                const paymentOverlay = document.createElement('div');
                paymentOverlay.className = 'video-payment-overlay';
                paymentOverlay.innerHTML = `
                    <h3>Preview Ended</h3>
                    <p>Unlock the full video to continue watching.</p>
                    <button class="pay-to-watch-btn" data-video-id="${videoId}">Pay K${videoData.price.toFixed(2)} to Watch</button>
                `;
                reelItem.appendChild(paymentOverlay);
                paymentOverlay.querySelector('.pay-to-watch-btn').addEventListener('click', handleVideoPurchase);
            }
        }, 18000); // 18 seconds
    }
}

function handleReelPause(e) {
    clearTimeout(reelPreviewTimeout);
}

function handleVideoPurchase(e) {
    const videoId = parseInt(e.currentTarget.dataset.videoId);
    const video = videos.find(v => v.id === videoId);
    const artist = artists.find(a => a.id === video.artistId);

    if (!video || !isLoggedIn) {
        if(!isLoggedIn) authModal.style.display = 'flex';
        return;
    }

    if (userProfile.walletBalance < video.price) {
        showAlert("Insufficient funds in your wallet.");
        return;
    }

    showConfirm(`Confirm purchase of "${video.title}" for K${video.price.toFixed(2)}?`, () => {
        userProfile.walletBalance -= video.price;
        if (artist) {
            artist.walletBalance += (video.price * 0.5); // Artist gets 50%
        }
        video.purchased = true; 

        const reelItem = document.querySelector(`.reel-item[data-video-id="${videoId}"]`);
        const overlay = reelItem.querySelector('.video-payment-overlay');
        if (overlay) overlay.remove();
        
        const videoEl = reelItem.querySelector('.reel-video');
        if (videoEl) videoEl.play();

        showAlert('Purchase successful! You can now watch the full video.');
        addNotification(`You paid K${video.price.toFixed(2)} for "${video.title}".`);
        renderUserProfile();
    });
}

function handleReelLike(e) {
    const button = e.currentTarget;
    const videoId = parseInt(button.dataset.videoId);
    const video = videos.find(v => v.id === videoId);
    if (!video) return;

    video.liked = !video.liked;

    if (video.liked) {
        video.likes++;
        const reelItem = button.closest('.reel-item');
        const animationIcon = reelItem.querySelector('.like-animation');
        animationIcon.classList.add('animate');
        animationIcon.addEventListener('animationend', () => {
            animationIcon.classList.remove('animate');
        }, { once: true });
    } else {
        video.likes--;
    }
    
    const icon = button.querySelector('i');
    const countSpan = button.querySelector('span');
    icon.classList.toggle('liked', video.liked);
    countSpan.textContent = formatNumber(video.likes);
}

function toggleMute(e) {
    const video = e.currentTarget;
    video.muted = !video.muted;
    
    const icon = video.parentElement.querySelector('.reel-sound-icon');
    icon.className = `fas ${video.muted ? 'fa-volume-mute' : 'fa-volume-up'} reel-sound-icon visible`;
    setTimeout(() => icon.classList.remove('visible'), 800);
}

function openArtistModal(artistId) {
    const artist = artists.find(a => a.id == artistId);
    if (!artist) return;
    currentArtistId = artistId;
    modalArtistName.textContent = artist.name;
    modalArtistPic.src = artist.pic;
    modalArtistFollowers.textContent = `${formatNumber(artist.followers)} followers`;
    artistBio.textContent = artist.bio;
    modalFollowBtn.dataset.artistId = artistId;
    
    const isFollowing = userProfile.followedArtists.includes(parseInt(artistId));
    modalFollowBtn.textContent = isFollowing ? 'Unfollow' : 'Follow';
    modalFollowBtn.classList.toggle('following', isFollowing);

    const artistMusic = musicData.filter(m => m.artistId == artistId);
    artistMusicList.innerHTML = artistMusic.length === 0 ? '<p>No music available</p>' : '';
    artistMusic.forEach(music => {
        const musicItem = document.createElement('div');
        musicItem.className = 'music-item';
        musicItem.innerHTML = createMusicItemHTML(music, artist);
        artistMusicList.appendChild(musicItem);
        setupMusicItemEventListeners(musicItem);
    });
    
    renderArtistVideos(artistId);

    artistModal.style.display = 'flex';
}

function renderArtistVideos(artistId) {
    const artistVids = videos.filter(v => v.artistId == artistId);
    artistVideosGrid.innerHTML = '';
    if (artistVids.length === 0) {
        artistVideosGrid.innerHTML = '<p style="text-align: center; color: #777; padding: 20px;">This creator has not uploaded any videos yet.</p>';
        return;
    }
    artistVids.forEach(video => {
        const contentItem = document.createElement('div');
        contentItem.className = 'profile-post-item';
        contentItem.innerHTML = `
            <video src="${video.file}" muted loop controlslist="nodownload" preload="metadata"></video>
            <div class="post-overlay-info">
                <div class="stats-info"><i class="fas fa-eye"></i> ${formatNumber(video.views)}</div>
            </div>`;
        contentItem.addEventListener('click', () => {
             const videoIndex = videos.findIndex(v => v.id === video.id);
            if (videoIndex > -1) {
                const [clickedVideo] = videos.splice(videoIndex, 1);
                videos.unshift(clickedVideo);
                closeArtistModal.click();
                switchScreen('reelsScreen');
                footerButtons.forEach(btn => btn.classList.remove('active'));
                document.querySelector('.footer-icon-btn[data-screen="reelsScreen"]').classList.add('active');
            }
        });
        artistVideosGrid.appendChild(contentItem);
    });
}

function toggleFollowArtist(e) {
    const artistId = parseInt(e.currentTarget.dataset.artistId);
    const artist = artists.find(a => a.id === artistId);
    if (!artist) return;

    const isFollowing = userProfile.followedArtists.includes(artistId);

    if (isFollowing) {
        userProfile.followedArtists = userProfile.followedArtists.filter(id => id !== artistId);
        userProfile.following--;
        artist.followers--;
    } else {
        userProfile.followedArtists.push(artistId);
        userProfile.following++;
        artist.followers++;
    }
    
    modalFollowBtn.textContent = !isFollowing ? 'Unfollow' : 'Follow';
    modalFollowBtn.classList.toggle('following', !isFollowing);
    modalArtistFollowers.textContent = `${formatNumber(artist.followers)} followers`;
    renderUserProfile(); 
}

function handleSearchInput(e) { 
    const query = e.target.value.toLowerCase().trim();
    const musicItems = allMusicListContainer.querySelectorAll('.music-item');
    
    musicItems.forEach(item => {
        const musicId = parseInt(item.dataset.musicId);
        const music = musicData.find(m => m.id === musicId);
        if (music) {
            const title = music.title.toLowerCase();
            const artist = artists.find(a => a.id === music.artistId)?.name.toLowerCase() || '';

            if (title.includes(query) || artist.includes(query)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        }
    });
}

function handleMainSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const resultsContainer = document.getElementById('searchResults');
    
    resultsContainer.innerHTML = ''; 

    if (!query) { return; }

    let resultsHTML = '';
    
    // Search Artists
    const matchedArtists = artists.filter(artist => artist.name.toLowerCase().includes(query));
    if (matchedArtists.length > 0) {
        resultsHTML += `<h3 class="music-section-title">Artists</h3>`;
        matchedArtists.forEach(artist => {
            resultsHTML += `
                <div class="search-result-item" data-type="artist" data-id="${artist.id}">
                    <img src="${artist.pic}" alt="${artist.name}" class="music-item-cover" style="width: 50px; height: 50px; border-radius: 50%;">
                    <div class="music-details">
                        <h3>${artist.name}</h3>
                        <p>Artist</p>
                    </div>
                </div>`;
        });
    }
    
    // Search Videos
    const matchedVideos = videos.filter(video => video.title.toLowerCase().includes(query));
     if (matchedVideos.length > 0) {
        resultsHTML += `<h3 class="music-section-title" style="margin-top: 20px;">Videos</h3>`;
        matchedVideos.forEach(video => {
            const artist = artists.find(a => a.id === video.artistId);
            resultsHTML += `
                <div class="search-result-item" data-type="video" data-id="${video.id}">
                     <video src="${video.file}" muted style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;" controlslist="nodownload" preload="metadata"></video>
                    <div class="music-details">
                        <h3>${video.title}</h3>
                        <p>by ${artist ? artist.name : 'Unknown'}</p>
                    </div>
                </div>`;
        });
    }


    if(resultsHTML === '') {
        resultsHTML = '<p style="text-align: center; color: #777; padding-top: 20px;">No results found.</p>';
    }

    resultsContainer.innerHTML = resultsHTML;

    // Add event listeners to results
    document.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const type = e.currentTarget.dataset.type;
            const id = parseInt(e.currentTarget.dataset.id);
            
            searchModal.classList.remove('active'); 
            mainSearchInput.value = '';
            resultsContainer.innerHTML = '';

            if (type === 'artist') {
                openArtistModal(id);
            } else if (type === 'video') {
                 const videoIndex = videos.findIndex(v => v.id === id);
                if (videoIndex > -1) {
                    const [clickedVideo] = videos.splice(videoIndex, 1);
                    videos.unshift(clickedVideo);
                    switchScreen('reelsScreen');
                    footerButtons.forEach(btn => btn.classList.remove('active'));
                    document.querySelector('.footer-icon-btn[data-screen="reelsScreen"]').classList.add('active');
                }
            }
        });
    });
}

function handleHomeSearch(e) {
    const query = e.target.value.toLowerCase().trim();

    if (!query) {
        // Restore default view if query is cleared
        homeContentGrid.innerHTML = `
            <h3 class="music-section-title">All Music</h3>
            <div class="music-grid" id="homeMusicGrid"></div>
        `;
        renderHomeMusicGrid();
        return;
    }

    // Search for creators (artists)
    const matchedArtists = artists.filter(artist => artist.name.toLowerCase().includes(query));

    if (matchedArtists.length > 0) {
        homeContentGrid.innerHTML = `<h3 class="music-section-title">Creators matching "${e.target.value}"</h3>`;
        matchedArtists.forEach(artist => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.dataset.type = 'artist';
            resultItem.dataset.id = artist.id;
            resultItem.innerHTML = `
                <img src="${artist.pic}" alt="${artist.name}" class="music-item-cover" style="width: 50px; height: 50px; border-radius: 50%;">
                <div class="music-details">
                    <h3>${artist.name}</h3>
                    <p>Creator</p>
                </div>`;
            resultItem.addEventListener('click', () => {
                openArtistModal(artist.id);
            });
            homeContentGrid.appendChild(resultItem);
        });
    } else {
        homeContentGrid.innerHTML = `<p style="text-align: center; color: #777; padding-top: 20px;">No creators found for "${e.target.value}".</p>`;
    }
}


// --- COMMENTS & TAGGING ---
function openCommentsModal(videoId) {
    const video = videos.find(v => v.id == videoId);
    if (!video) return;

    if (video.commentsDisabled) {
        commentsList.innerHTML = '<p style="text-align: center; color: #888; padding: 20px;">Comments have been disabled for this video.</p>';
        commentInputForm.style.display = 'none';
    } else {
        commentsList.innerHTML = '';
        if (video.comments.length > 0) {
             video.comments.forEach(comment => {
                const item = document.createElement('div');
                item.className = 'comment-item';
                
                let deleteBtnHTML = '';
                if (isLoggedIn && comment.userId === userProfile.id) {
                    deleteBtnHTML = `<button class="comment-delete-btn" data-comment-id="${comment.id}" data-video-id="${video.id}"><i class="fas fa-trash-alt"></i></button>`;
                }

                item.innerHTML = `
                    <div class="comment-text">
                        <b class="comment-author">${comment.user}:</b> 
                        <span>${renderCommentText(comment.text)}</span>
                    </div>
                    ${deleteBtnHTML}`;
                commentsList.appendChild(item);
            });
        } else {
            commentsList.innerHTML = '<p style="text-align: center; color: #888; padding: 20px;">No comments yet. Be the first to comment!</p>';
        }
        commentInputForm.style.display = 'flex';
    }

    commentInputForm.dataset.videoId = videoId;
    commentsModal.classList.add('active');
}

function closeCommentsModal() {
    commentsModal.classList.remove('active');
    tagSuggestions.style.display = 'none';
}

function handlePostComment(e) {
    e.preventDefault();
    const text = commentInput.value.trim();
    const videoId = e.currentTarget.dataset.videoId;
    if(!text || !videoId) return;
    
    if (!isLoggedIn) {
        showAlert("Please log in to post a comment.");
        authModal.style.display = 'flex';
        return;
    }

    const containsHateSpeech = hateSpeechKeywords.some(keyword => text.toLowerCase().includes(keyword));
    if (containsHateSpeech) {
        showAlert('Your comment could not be posted. Please avoid using inappropriate language. This is a warning.');
        commentInput.value = '';
        return;
    }

    const video = videos.find(v => v.id == videoId);
    if (video && !video.commentsDisabled) {
        video.comments.push({
            id: Date.now(),
            user: userProfile.name, 
            userId: userProfile.id,
            text: text
        });
        commentInput.value = '';
        openCommentsModal(videoId); 
        const reelItem = document.querySelector(`.reel-item[data-video-id="${videoId}"]`);
        if(reelItem){
            const commentCountSpan = reelItem.querySelector('.fa-comment, .fa-comment-slash')?.nextElementSibling;
            if (commentCountSpan) {
                commentCountSpan.textContent = video.comments.length;
            }
        }
    }
}

function handleDeleteComment(e) {
    const deleteBtn = e.target.closest('.comment-delete-btn');
    if (!deleteBtn) return;

    const commentId = parseInt(deleteBtn.dataset.commentId);
    const videoId = parseInt(deleteBtn.dataset.videoId);

    const video = videos.find(v => v.id === videoId);
    if (video) {
        const commentIndex = video.comments.findIndex(c => c.id === commentId);
        if (commentIndex > -1) {
            showConfirm("Are you sure you want to delete this comment?", () => {
                video.comments.splice(commentIndex, 1);
                openCommentsModal(videoId); 
            });
        }
    }
}

function renderCommentText(text) {
    return text.replace(/@(\w+)/g, '<span class="artist-tag">@$1</span>');
}

function handleTaggingInput(e) {
    const text = e.target.value;
    const atIndex = text.lastIndexOf('@');
    
    if (atIndex === -1 || text.includes(' ', atIndex)) {
        tagSuggestions.style.display = 'none';
        return;
    }

    const query = text.substring(atIndex + 1).toLowerCase();
    const matchedArtists = artists.filter(a => a.name.toLowerCase().startsWith(query));

    if (matchedArtists.length > 0) {
        tagSuggestions.innerHTML = '';
        matchedArtists.forEach(artist => {
            const item = document.createElement('div');
            item.className = 'tag-suggestion-item';
            item.textContent = artist.name;
            item.onclick = () => selectTagSuggestion(artist.name, atIndex);
            tagSuggestions.appendChild(item);
        });
        tagSuggestions.style.display = 'block';
    } else {
        tagSuggestions.style.display = 'none';
    }
}

function selectTagSuggestion(name, atIndex) {
    const textBefore = commentInput.value.substring(0, atIndex);
    commentInput.value = `${textBefore}@${name} `;
    tagSuggestions.style.display = 'none';
    commentInput.focus();
}

// --- NEW & UPDATED FUNCTIONS ---

function simulateUpload(form, onComplete) {
    const progressBarContainer = form.querySelector('.progress-bar-container');
    const progressBar = form.querySelector('.progress-bar');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (!progressBarContainer || !progressBar || !submitBtn) {
        onComplete();
        return;
    }

    const originalButtonHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="loading-spinner" style="width: 16px; height: 16px; border-width: 2px; margin-right: 10px;"></span><span>Uploading...</span>`;

    progressBar.style.width = '0%';
    progressBar.textContent = '0%';
    progressBarContainer.style.display = 'block';
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 3) + 1; // A slightly slower, more realistic progression

        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            progressBar.style.width = `${progress}%`;
            progressBar.textContent = `${progress}%`;
            
            setTimeout(() => {
                progressBarContainer.style.display = 'none';
                submitBtn.innerHTML = originalButtonHTML;
                submitBtn.disabled = false;
                onComplete();
            }, 500);
        } else {
             progressBar.style.width = `${progress}%`;
             progressBar.textContent = `${progress}%`;
        }

    }, 80); 
}

function openReportModal(videoId) {
    if (!isLoggedIn) {
        authModal.style.display = 'flex';
        return;
    }
    reportForm.dataset.videoId = videoId;
    reportModal.style.display = 'flex';
    document.getElementById('reportReason').value = ''; 
}

function handleReportSubmit(e) {
    e.preventDefault();
    const reason = document.getElementById('reportReason').value.trim();
    const videoId = reportForm.dataset.videoId;

    if (!reason) {
        showAlert("Please provide a reason for the report.");
        return;
    }

    console.log(`Reporting video ID ${videoId} for reason: ${reason}`);
    
    reportModal.style.display = 'none';
    showAlert('Report submitted. Our team will review it. Thank you for your feedback.');
}

function togglePasswordVisibility(e) {
    const icon = e.currentTarget;
    const passwordInput = icon.previousElementSibling; // Get the input right before the icon
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function showBioEditor() {
    document.querySelector('.profile-bio').style.display = 'none';
    editBioContainer.style.display = 'flex';
    bioTextarea.value = userProfile.bio;
    bioTextarea.focus();
}

function saveBio() {
    userProfile.bio = bioTextarea.value.trim();
    profileBioText.textContent = userProfile.bio;
    
    document.querySelector('.profile-bio').style.display = 'block';
    editBioContainer.style.display = 'none';
    showAlert('Bio updated successfully!');
}

function handleShare(e) {
    const target = e.target.closest('.share-btn');
    if (!target) return;

    const type = target.dataset.type;
    const id = target.dataset.id;
    if (!type || !id) return;

    const link = `https://iconnect.app/share/${type}/${id}`;
    showShareLinkModal(link);
}

// --- NOTIFICATIONS & ALERTS ---
function addNotification(content) {
    notifications.unshift({ id: Date.now(), content: content, time: 'Just now', read: false });
    unreadNotifications++;
    updateNotificationBadge(); renderNotifications();
    notificationSound.play().catch(e => { /* User gesture not required for this to fail */ });
}
function updateNotificationBadge() {
    notificationBadge.style.display = unreadNotifications > 0 ? 'flex' : 'none';
    notificationBadge.textContent = unreadNotifications > 9 ? '9+' : unreadNotifications;
}
function renderNotifications() {
    notificationList.innerHTML = notifications.length === 0 ? '<div class="notification-item">No notifications</div>' : '';
    notifications.forEach(n => {
        const item = document.createElement('div');
        item.className = `notification-item ${n.read ? '' : 'unread'}`;
        item.innerHTML = `<div class="notification-content">${n.content}</div><div class="notification-time">${n.time}</div>`;
        item.onclick = () => { if (!n.read) { n.read = true; unreadNotifications--; updateNotificationBadge(); item.classList.remove('unread'); }};
        notificationList.appendChild(item);
    });
}
function showAlert(message) {
    alertMessage.textContent = message;
    alertButtons.innerHTML = `<button id="alertCloseBtn">OK</button>`;
    alertModal.style.display = 'flex';
    document.getElementById('alertCloseBtn').onclick = () => alertModal.style.display = 'none';
}
function showConfirm(message, onConfirm) {
    alertMessage.textContent = message;
    alertButtons.innerHTML = `<button id="confirmCancelBtn" class="cancel-btn">Cancel</button><button id="confirmOkBtn">Confirm</button>`;
    alertModal.style.display = 'flex';
    document.getElementById('confirmOkBtn').onclick = () => { alertModal.style.display = 'none'; onConfirm(); };
    document.getElementById('confirmCancelBtn').onclick = () => { alertModal.style.display = 'none'; };
}

function showShareLinkModal(link) {
    alertMessage.innerHTML = `Share this link:<br><strong style="word-break: break-all;">${link}</strong>`;
    alertButtons.innerHTML = `<button id="copyLinkBtn" class="save-btn" style="margin-right: 10px; width: auto; padding: 10px 20px;">Copy</button><button id="alertCloseBtn" class="cancel-btn">Close</button>`;
    alertModal.style.display = 'flex';
    document.getElementById('copyLinkBtn').onclick = () => copyToClipboard(link);
    document.getElementById('alertCloseBtn').onclick = () => alertModal.style.display = 'none';
}

// --- UTILS ---
function formatNumber(num) { return (num || 0).toLocaleString(); }
function formatTime(seconds) {
    seconds = Math.floor(seconds);
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
         navigator.clipboard.writeText(text).then(() => {
            showAlert('Link copied to clipboard!');
         }).catch(err => {
            console.error('Async clipboard copy failed:', err);
            fallbackCopy(text);
         });
    } else {
        fallbackCopy(text);
    }
}
function fallbackCopy(text) {
     const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        showAlert('Link copied to clipboard!');
    } catch (err) {
        console.error('Fallback copy failed:', err);
        showAlert('Could not copy link.');
    }
    document.body.removeChild(textArea);
}

document.addEventListener('DOMContentLoaded', initApp);
