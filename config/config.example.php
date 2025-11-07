<?php
/**
 * iConnect Configuration Example
 * Copy this file to config.php and update with your actual values
 * NEVER commit config.php to version control
 */

// Environment
define('APP_ENV', 'development'); // 'development' or 'production'
define('APP_DEBUG', true); // Set to false in production
define('APP_URL', 'http://localhost/Iconnecty/public');
define('APP_NAME', 'iConnect');

// Database Configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'iconnect');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Security
define('JWT_SECRET', 'CHANGE_THIS_TO_A_RANDOM_STRING_AT_LEAST_32_CHARS'); // Generate: openssl rand -base64 32
define('CSRF_TOKEN_NAME', '_csrf_token');
define('SESSION_NAME', 'iconnect_session');
define('SESSION_LIFETIME', 7200); // 2 hours in seconds
define('PASSWORD_COST', 12); // bcrypt cost factor

// File Upload Settings
define('UPLOAD_MAX_FILE_SIZE', 100 * 1024 * 1024); // 100MB
define('UPLOAD_MAX_VIDEO_SIZE', 100 * 1024 * 1024); // 100MB
define('UPLOAD_MAX_MUSIC_SIZE', 30 * 1024 * 1024); // 30MB
define('UPLOAD_MAX_IMAGE_SIZE', 5 * 1024 * 1024); // 5MB
define('ALLOWED_VIDEO_TYPES', ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo']);
define('ALLOWED_MUSIC_TYPES', [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/wave',
    'audio/x-pn-wav',
    'audio/ogg'
]);
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

// File Paths
define('UPLOAD_PATH', dirname(__DIR__) . '/uploads/');
define('VIDEO_UPLOAD_PATH', UPLOAD_PATH . 'videos/');
define('MUSIC_UPLOAD_PATH', UPLOAD_PATH . 'music/');
define('PROFILE_UPLOAD_PATH', UPLOAD_PATH . 'profiles/');
define('THUMBNAIL_PATH', UPLOAD_PATH . 'videos/thumbnails/');
define('TEMP_UPLOAD_PATH', UPLOAD_PATH . 'temp/');

// URLs for uploaded files
define('UPLOAD_URL', APP_URL . '/../uploads/');
define('VIDEO_URL', UPLOAD_URL . 'videos/');
define('MUSIC_URL', UPLOAD_URL . 'music/');
define('PROFILE_URL', UPLOAD_URL . 'profiles/');

// Pagination
define('POSTS_PER_PAGE', 20);
define('COMMENTS_PER_PAGE', 50);
define('NOTIFICATIONS_PER_PAGE', 30);

// Payment Configuration (Zambia - MTN & Airtel)
define('MTN_API_KEY', 'your_mtn_api_key');
define('MTN_API_SECRET', 'your_mtn_api_secret');
define('MTN_API_URL', 'https://api.mtn.com/v1/');
define('AIRTEL_API_KEY', 'your_airtel_api_key');
define('AIRTEL_API_SECRET', 'your_airtel_api_secret');
define('AIRTEL_API_URL', 'https://api.airtel.com/v1/');
define('MINIMUM_WITHDRAWAL', 10.00); // ZMW
define('PAID_CONTENT_PRICE', 2.00); // ZMW
define('PLATFORM_FEE', 0.15); // 15% platform fee

// Email Configuration (for notifications and password reset)
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', 'your-email@gmail.com');
define('SMTP_PASSWORD', 'your-email-password');
define('SMTP_FROM_EMAIL', 'noreply@iconnect.zm');
define('SMTP_FROM_NAME', 'iConnect');

// Rate Limiting
define('LOGIN_ATTEMPT_LIMIT', 5); // Max failed login attempts
define('LOGIN_ATTEMPT_WINDOW', 900); // 15 minutes in seconds
define('API_RATE_LIMIT', 100); // requests per minute
define('UPLOAD_RATE_LIMIT', 10); // uploads per hour

// Content Moderation
define('HATE_SPEECH_ENABLED', true);
define('AUTO_DELETE_HATE_SPEECH', true);
define('MAX_WARNINGS', 3);

// Cache Settings
define('CACHE_ENABLED', true);
define('CACHE_LIFETIME', 3600); // 1 hour in seconds

// Logging
define('ERROR_LOG_PATH', dirname(__DIR__) . '/storage/logs/error.log');
define('ACCESS_LOG_PATH', dirname(__DIR__) . '/storage/logs/access.log');
define('LOG_LEVEL', 'debug'); // debug, info, warning, error

// Third Party APIs
define('COUNTRY_API_URL', 'https://restcountries.com/v3.1/all?fields=name,flags');

// Timezone
date_default_timezone_set('Africa/Lusaka');

// Error Reporting
if (APP_ENV === 'development') {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(E_ALL & ~E_NOTICE);
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', ERROR_LOG_PATH);
}

// Session Configuration
ini_set('session.cookie_httponly', 1);
ini_set('session.use_only_cookies', 1);
ini_set('session.cookie_secure', APP_ENV === 'production' ? 1 : 0); // Require HTTPS in production
ini_set('session.cookie_samesite', 'Strict');

