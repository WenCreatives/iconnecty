/**
 * API Service
 * Handles all AJAX calls to the backend
 */

function resolveApiBaseUrl() {
    const { origin, pathname, protocol, hostname, port } = window.location;
    const normalizedPath = pathname.replace(/\/+$/, '');
    const publicIndex = normalizedPath.toLowerCase().lastIndexOf('/public');
    const appBasePath = publicIndex >= 0 ? normalizedPath.slice(0, publicIndex) : '';

    // VS Code Live Server serves static files only and cannot execute PHP.
    const isLiveServerPort = port === '5500' || port === '5501';
    const backendOrigin = isLiveServerPort ? `${protocol}//${hostname}` : origin;

    return `${backendOrigin}${appBasePath}/api/v1`;
}

const API_BASE_URL = resolveApiBaseUrl();

class ApiService {
    /**
     * Make API request
     */
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add CSRF token if available
        const csrfToken = this.getCsrfToken();
        if (csrfToken) {
            config.headers['X-CSRF-Token'] = csrfToken;
            if (config.body && typeof config.body === 'object') {
                config.body.csrf_token = csrfToken;
            }
        }

        try {
            const response = await fetch(url, config);
            const rawText = await response.text();
            let data = null;

            if (rawText) {
                try {
                    data = JSON.parse(rawText);
                } catch (parseError) {
                    console.error('API Response Parse Error:', parseError);
                    throw new Error('Invalid JSON response received from server');
                }
            }

            if (!response.ok) {
                const message = data && data.error ? data.error : `HTTP ${response.status}`;
                throw new Error(message);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    /**
     * Get CSRF token (will be set by backend)
     */
    getCsrfToken() {
        // In a real app, this would come from a meta tag or initial API call
        return sessionStorage.getItem('csrf_token');
    }

    /**
     * Set CSRF token
     */
    setCsrfToken(token) {
        sessionStorage.setItem('csrf_token', token);
    }

    // ============ AUTHENTICATION ============

    /**
     * Register new user
     */
    async register(username, email, phone, password) {
        const data = await this.request('/auth/register.php', {
            method: 'POST',
            body: JSON.stringify({ username, email, phone, password })
        });
        
        if (data.success && data.user) {
            this.setCurrentUser(data.user);
        }
        
        return data;
    }

    /**
     * Login user
     */
    async login(identifier, password) {
        const data = await this.request('/auth/login.php', {
            method: 'POST',
            body: JSON.stringify({ identifier, password })
        });
        
        if (data.success && data.user) {
            this.setCurrentUser(data.user);
        }
        
        return data;
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            await this.request('/auth/logout.php', { method: 'POST' });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearCurrentUser();
        }
    }

    /**
     * Request password reset
     */
    async requestPasswordReset(email) {
        return this.request('/auth/reset-password.php', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
    }

    /**
     * Reset password with token
     */
    async resetPassword(token, password) {
        return this.request('/auth/reset-password.php', {
            method: 'POST',
            body: JSON.stringify({ token, password })
        });
    }

    // ============ USER MANAGEMENT ============

    /**
     * Get current user
     */
    getCurrentUser() {
        const userStr = sessionStorage.getItem('current_user');
        return userStr ? JSON.parse(userStr) : null;
    }

    /**
     * Set current user
     */
    setCurrentUser(user) {
        sessionStorage.setItem('current_user', JSON.stringify(user));
    }

    /**
     * Clear current user
     */
    clearCurrentUser() {
        sessionStorage.removeItem('current_user');
        sessionStorage.removeItem('csrf_token');
    }

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    }

    /**
     * Get user profile
     */
    async getUserProfile(userId = null) {
        const endpoint = userId ? `/users/profile.php?id=${userId}` : '/users/profile.php';
        return this.request(endpoint, { method: 'GET' });
    }

    /**
     * Update user profile
     */
    async updateProfile(data) {
        return this.request('/users/update.php', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * Upload profile picture
     */
    async uploadProfilePicture(file) {
        const formData = new FormData();
        formData.append('profile_picture', file);

        const url = `${API_BASE_URL}/users/upload-profile-picture.php`;
        const csrfToken = this.getCsrfToken();

        const headers = {};
        if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                headers: headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }

            // Update current user in session storage
            if (data.success && data.user) {
                this.setCurrentUser(data.user);
            }

            return data;
        } catch (error) {
            console.error('Profile picture upload error:', error);
            throw error;
        }
    }

    // ============ CONTENT ============

    /**
     * List content (video/music)
     */
    async getContent(type = 'all', page = 1, perPage = 20) {
        const params = new URLSearchParams();
        if (type && type !== 'all') {
            params.append('type', type);
        }
        params.append('page', page);
        if (perPage) {
            params.append('per_page', perPage);
        }

        const query = params.toString();
        return this.request(`/content/list.php${query ? `?${query}` : ''}`, {
            method: 'GET'
        });
    }

    /**
     * Follow a user
     */
    async followUser(userId) {
        return this.request('/users/follow.php', {
            method: 'POST',
            body: JSON.stringify({ user_id: userId })
        });
    }

    /**
     * Unfollow a user
     */
    async unfollowUser(userId) {
        return this.request('/users/unfollow.php', {
            method: 'POST',
            body: JSON.stringify({ user_id: userId })
        });
    }

    // ============ CONTENT MANAGEMENT ============

    /**
     * Get feed
     */
    async getFeed(page = 1, type = 'all') {
        return this.request(`/content/feed.php?page=${page}&type=${type}`, {
            method: 'GET'
        });
    }

    /**
     * Upload content (video/music)
     */
    async uploadContent(formData) {
        const url = `${API_BASE_URL}/content/upload.php`;
        const csrfToken = this.getCsrfToken();

        const headers = {};
        if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                body: formData,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }

            if (data.success && data.user) {
                this.setCurrentUser(data.user);
            }

            return data;
        } catch (error) {
            console.error('Content upload error:', error);
            throw error;
        }
    }

    /**
     * Delete content
     */
    async deleteContent(contentId) {
        return this.request('/content/delete.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    /**
     * Report content
     */
    async reportContent(contentId, reason, description) {
        return this.request('/content/report.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId, reason, description })
        });
    }

    // ============ INTERACTIONS ============

    /**
     * Like content
     */
    async likeContent(contentId) {
        return this.request('/interactions/like.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    /**
     * Unlike content
     */
    async unlikeContent(contentId) {
        return this.request('/interactions/unlike.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    /**
     * Add comment
     */
    async addComment(contentId, commentText) {
        return this.request('/interactions/comment.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId, comment: commentText })
        });
    }

    /**
     * Delete comment
     */
    async deleteComment(commentId) {
        return this.request('/interactions/comment.php', {
            method: 'DELETE',
            body: JSON.stringify({ comment_id: commentId })
        });
    }

    /**
     * Get comments for content
     */
    async getComments(contentId, page = 1) {
        return this.request(`/interactions/comments.php?content_id=${contentId}&page=${page}`, {
            method: 'GET'
        });
    }

    /**
     * Share content
     */
    async shareContent(contentId) {
        return this.request('/interactions/share.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    /**
     * Repost content
     */
    async repostContent(contentId) {
        return this.request('/interactions/repost.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    // ============ PAYMENTS ============

    /**
     * Purchase paid content
     */
    async purchaseContent(contentId) {
        return this.request('/payments/purchase.php', {
            method: 'POST',
            body: JSON.stringify({ content_id: contentId })
        });
    }

    /**
     * Request withdrawal
     */
    async requestWithdrawal(amount, provider, phoneNumber) {
        return this.request('/payments/withdraw.php', {
            method: 'POST',
            body: JSON.stringify({ amount, provider, phone_number: phoneNumber })
        });
    }

    /**
     * Get earnings
     */
    async getEarnings(page = 1) {
        return this.request(`/payments/earnings.php?page=${page}`, {
            method: 'GET'
        });
    }

    // ============ NOTIFICATIONS ============

    /**
     * Get notifications
     */
    async getNotifications(page = 1) {
        return this.request(`/notifications/list.php?page=${page}`, {
            method: 'GET'
        });
    }

    /**
     * Mark notification as read
     */
    async markNotificationRead(notificationId) {
        return this.request('/notifications/mark-read.php', {
            method: 'POST',
            body: JSON.stringify({ notification_id: notificationId })
        });
    }

    /**
     * Clear all notifications
     */
    async clearNotifications() {
        return this.request('/notifications/clear.php', {
            method: 'POST'
        });
    }
}

// Create singleton instance
const api = new ApiService();

