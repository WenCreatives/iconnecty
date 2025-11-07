/**
 * Utility Functions
 */

// Format number with K/M suffix
function formatNumber(num) {
    if (!num) return '0';
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
}

// Time ago formatting
function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) {
        const mins = Math.floor(seconds / 60);
        return mins + ' min' + (mins > 1 ? 's' : '') + ' ago';
    }
    if (seconds < 86400) {
        const hours = Math.floor(seconds / 3600);
        return hours + ' hour' + (hours > 1 ? 's' : '') + ' ago';
    }
    if (seconds < 604800) {
        const days = Math.floor(seconds / 86400);
        return days + ' day' + (days > 1 ? 's' : '') + ' ago';
    }
    if (seconds < 2592000) {
        const weeks = Math.floor(seconds / 604800);
        return weeks + ' week' + (weeks > 1 ? 's' : '') + ' ago';
    }
    if (seconds < 31536000) {
        const months = Math.floor(seconds / 2592000);
        return months + ' month' + (months > 1 ? 's' : '') + ' ago';
    }
    const years = Math.floor(seconds / 31536000);
    return years + ' year' + (years > 1 ? 's' : '') + ' ago';
}

// Format duration in seconds to MM:SS
function formatDuration(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Format file size
function formatFileSize(bytes) {
    const units = ['B', 'KB', 'MB', 'GB'];
    bytes = Math.max(bytes, 0);
    const pow = Math.floor((bytes ? Math.log(bytes) : 0) / Math.log(1024));
    const powFinal = Math.min(pow, units.length - 1);
    const bytesFinal = bytes / Math.pow(1024, powFinal);
    return Math.round(bytesFinal * 100) / 100 + ' ' + units[powFinal];
}

// Truncate text with ellipsis
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
}

// Copy text to clipboard
async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            const success = document.execCommand('copy');
            document.body.removeChild(textArea);
            return success;
        }
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}

// Sanitize HTML
function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Generate avatar URL or placeholder
function getAvatarUrl(profilePicture, displayName = 'User') {
    if (profilePicture && !profilePicture.includes('placehold.co')) {
        return profilePicture;
    }
    // Generate colored placeholder
    const colors = ['ff0050', '00f2fe', 'ff6b6b', '4ecdc4', '45b7d1', 'f9ca24', '6c5ce7'];
    const colorIndex = displayName.charCodeAt(0) % colors.length;
    const initial = displayName.charAt(0).toUpperCase();
    return `https://placehold.co/100x100/${colors[colorIndex]}/ffffff?text=${initial}`;
}

// Show loading spinner
function showLoading(element) {
    if (!element) return;
    element.innerHTML = '<div style="text-align:center;padding:20px;"><i class="fas fa-spinner fa-spin fa-2x"></i></div>';
}

// Hide loading spinner
function hideLoading(element, content = '') {
    if (!element) return;
    element.innerHTML = content;
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Format currency
function formatCurrency(amount, currency = 'ZMW') {
    return `${currency} ${parseFloat(amount).toFixed(2)}`;
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone (Zambian format)
function validatePhone(phone) {
    const cleaned = phone.replace(/[^0-9]/g, '');
    return /^(0|260)?[7-9][0-9]{8}$/.test(cleaned);
}

// Show error message
function showError(message, element = null) {
    console.error('Error:', message);
    if (element) {
        element.innerHTML = `<div style="color:#ff0050;text-align:center;padding:10px;">${sanitizeHTML(message)}</div>`;
    } else {
        alert(message);
    }
}

// Parse API error
function parseApiError(error) {
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    if (error.error) return error.error;
    return 'An unknown error occurred';
}

