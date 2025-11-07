<?php
/**
 * Authentication Class
 * Handles user authentication, registration, and session management
 */

class Auth {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Register new user
     */
    public function register($username, $email, $phone, $password) {
        // Validate inputs
        if (!Security::validateUsername($username)) {
            return ['success' => false, 'error' => 'Invalid username format'];
        }
        
        if (!Security::validateEmail($email)) {
            return ['success' => false, 'error' => 'Invalid email address'];
        }
        
        if (!Security::validatePhone($phone)) {
            return ['success' => false, 'error' => 'Invalid phone number'];
        }
        
        if (!Security::validatePassword($password)) {
            return ['success' => false, 'error' => 'Password must be at least 8 characters long'];
        }
        
        // Check if email already exists (username can be duplicated)
        if ($this->db->exists('users', 'email = ?', [$email])) {
            return ['success' => false, 'error' => 'Email already registered'];
        }
        
        if ($this->db->exists('users', 'phone = ?', [$phone])) {
            return ['success' => false, 'error' => 'Phone number already registered'];
        }
        
        try {
            $this->db->beginTransaction();
            
            // Create user
            $userId = $this->db->insert('users', [
                'username' => $username,
                'email' => $email,
                'phone' => $phone,
                'password_hash' => Security::hashPassword($password),
                'status' => USER_STATUS_ACTIVE
            ]);
            
            // Create user profile
            $this->db->insert('user_profiles', [
                'user_id' => $userId,
                'display_name' => $username
            ]);
            
            // Create wallet
            $this->db->insert('wallets', [
                'user_id' => $userId,
                'balance' => 0.00,
                'currency' => 'ZMW'
            ]);
            
            // Create user settings
            $this->db->insert('user_settings', [
                'user_id' => $userId
            ]);
            
            $this->db->commit();
            
            // Log successful registration
            Security::recordLoginAttempt($email, Security::getClientIP(), true);
            
            return [
                'success' => true,
                'message' => 'Registration successful',
                'user_id' => $userId
            ];
            
        } catch (Exception $e) {
            $this->db->rollback();
            return ['success' => false, 'error' => 'Registration failed. Please try again.'];
        }
    }
    
    /**
     * Login user
     */
    public function login($identifier, $password) {
        $ipAddress = Security::getClientIP();
        
        // Check rate limiting
        if (!Security::checkRateLimit($identifier, 'login', LOGIN_ATTEMPT_LIMIT, LOGIN_ATTEMPT_WINDOW)) {
            return ['success' => false, 'error' => 'Too many login attempts. Please try again later.'];
        }
        
        // Find user by email, username, or phone
        $user = $this->db->fetchOne(
            "SELECT * FROM users WHERE (email = ? OR username = ? OR phone = ?) AND status = ?",
            [$identifier, $identifier, $identifier, USER_STATUS_ACTIVE]
        );
        
        if (!$user) {
            Security::recordLoginAttempt($identifier, $ipAddress, false);
            return ['success' => false, 'error' => 'Invalid credentials'];
        }
        
        // Verify password
        if (!Security::verifyPassword($password, $user['password_hash'])) {
            Security::recordLoginAttempt($identifier, $ipAddress, false);
            return ['success' => false, 'error' => 'Invalid credentials'];
        }
        
        // Update last login
        $this->db->update('users', ['last_login_at' => date('Y-m-d H:i:s')], 'id = ?', [$user['id']]);
        
        // Create session
        $this->createSession($user['id']);
        
        // Log successful login
        Security::recordLoginAttempt($identifier, $ipAddress, true);
        
        return [
            'success' => true,
            'message' => 'Login successful',
            'user' => $this->getUserData($user['id'])
        ];
    }
    
    /**
     * Create user session
     */
    private function createSession($userId) {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        
        // Regenerate session ID to prevent session fixation
        session_regenerate_id(true);
        
        $_SESSION['user_id'] = $userId;
        $_SESSION['logged_in'] = true;
        $_SESSION['ip_address'] = Security::getClientIP();
        $_SESSION['user_agent'] = Security::getUserAgent();
        $_SESSION['last_activity'] = time();
        
        // Store session in database
        $this->db->query(
            "INSERT INTO sessions (id, user_id, ip_address, user_agent, payload, last_activity) 
             VALUES (?, ?, ?, ?, ?, ?) 
             ON DUPLICATE KEY UPDATE last_activity = VALUES(last_activity)",
            [
                session_id(),
                $userId,
                Security::getClientIP(),
                Security::getUserAgent(),
                json_encode($_SESSION),
                date('Y-m-d H:i:s')
            ]
        );
    }
    
    /**
     * Check if user is logged in
     */
    public function isLoggedIn() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        
        if (empty($_SESSION['logged_in']) || empty($_SESSION['user_id'])) {
            return false;
        }
        
        // Check session timeout
        if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > SESSION_LIFETIME)) {
            $this->logout();
            return false;
        }
        
        // Validate IP and user agent (optional security measure)
        if ($_SESSION['ip_address'] !== Security::getClientIP()) {
            $this->logout();
            return false;
        }
        
        // Update last activity
        $_SESSION['last_activity'] = time();
        
        return true;
    }
    
    /**
     * Get current user ID
     */
    public function getCurrentUserId() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        return $_SESSION['user_id'] ?? null;
    }
    
    /**
     * Get current user data
     */
    public function getCurrentUser() {
        if (!$this->isLoggedIn()) {
            return null;
        }
        
        return $this->getUserData($this->getCurrentUserId());
    }
    
    /**
     * Get user data with profile
     */
    private function getUserData($userId) {
        return $this->db->fetchOne(
            "SELECT u.id, u.username, u.email, u.phone, u.status, u.created_at,
                    p.display_name, p.bio, p.profile_picture, p.cover_image, p.country,
                    p.followers_count, p.following_count, p.posts_count,
                    p.comments_disabled,
                    w.balance, w.total_earned,
                    s.notification_enabled
             FROM users u
             LEFT JOIN user_profiles p ON u.id = p.user_id
             LEFT JOIN wallets w ON u.id = w.user_id
             LEFT JOIN user_settings s ON u.id = s.user_id
             WHERE u.id = ?",
            [$userId]
        );
    }
    
    /**
     * Logout user
     */
    public function logout() {
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        
        $sessionId = session_id();
        
        // Delete session from database
        $this->db->delete('sessions', 'id = ?', [$sessionId]);
        
        // Clear session data
        $_SESSION = [];
        
        // Destroy session cookie
        if (isset($_COOKIE[session_name()])) {
            setcookie(session_name(), '', time() - 3600, '/');
        }
        
        // Destroy session
        session_destroy();
        
        return ['success' => true, 'message' => 'Logged out successfully'];
    }
    
    /**
     * Request password reset
     */
    public function requestPasswordReset($email) {
        if (!Security::validateEmail($email)) {
            return ['success' => false, 'error' => 'Invalid email address'];
        }
        
        $user = $this->db->fetchOne("SELECT id, email, username FROM users WHERE email = ?", [$email]);
        
        if (!$user) {
            // Don't reveal if email exists
            return ['success' => true, 'message' => 'If the email exists, a reset link will be sent'];
        }
        
        // Generate reset token
        $token = Security::generateToken(32);
        $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
        
        $this->db->insert('password_resets', [
            'email' => $email,
            'token' => hash('sha256', $token),
            'expires_at' => $expiresAt
        ]);
        
        // TODO: Send email with reset link
        // For now, return the token (in production, this should be sent via email)
        
        return [
            'success' => true,
            'message' => 'Password reset link sent to your email',
            'token' => $token // Remove this in production
        ];
    }
    
    /**
     * Reset password with token
     */
    public function resetPassword($token, $newPassword) {
        if (!Security::validatePassword($newPassword)) {
            return ['success' => false, 'error' => 'Password must be at least 8 characters long'];
        }
        
        $hashedToken = hash('sha256', $token);
        
        $reset = $this->db->fetchOne(
            "SELECT * FROM password_resets WHERE token = ? AND expires_at > NOW() AND used = 0",
            [$hashedToken]
        );
        
        if (!$reset) {
            return ['success' => false, 'error' => 'Invalid or expired reset token'];
        }
        
        try {
            $this->db->beginTransaction();
            
            // Update password
            $this->db->update(
                'users',
                ['password_hash' => Security::hashPassword($newPassword)],
                'email = ?',
                [$reset['email']]
            );
            
            // Mark token as used
            $this->db->update('password_resets', ['used' => 1], 'id = ?', [$reset['id']]);
            
            $this->db->commit();
            
            return ['success' => true, 'message' => 'Password reset successful'];
            
        } catch (Exception $e) {
            $this->db->rollback();
            return ['success' => false, 'error' => 'Password reset failed'];
        }
    }
    
    /**
     * Require authentication (use in API endpoints)
     */
    public function requireAuth() {
        if (!$this->isLoggedIn()) {
            http_response_code(HTTP_UNAUTHORIZED);
            echo json_encode(['success' => false, 'error' => 'Authentication required']);
            exit;
        }
    }
}

