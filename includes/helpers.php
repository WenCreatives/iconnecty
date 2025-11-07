<?php
/**
 * Helper Functions
 * Common utility functions used throughout the application
 */

/**
 * Send JSON response
 */
function sendJSON($data, $statusCode = 200) {
    // Clear any output that might have been generated
    if (ob_get_level()) {
        ob_end_clean();
    }
    
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Get JSON input from request body
 */
function getJSONInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?? [];
}

/**
 * Log message to file
 */
function logMessage($message, $level = 'info', $logFile = null) {
    if (!defined('ERROR_LOG_PATH')) {
        return;
    }
    
    $logFile = $logFile ?? ERROR_LOG_PATH;
    $timestamp = date('Y-m-d H:i:s');
    $formattedMessage = "[{$timestamp}] [{$level}] {$message}" . PHP_EOL;
    error_log($formattedMessage, 3, $logFile);
}

/**
 * Format number with K/M suffix
 */
function formatNumber($number) {
    if ($number >= 1000000) {
        return round($number / 1000000, 1) . 'M';
    } elseif ($number >= 1000) {
        return round($number / 1000, 1) . 'K';
    }
    return number_format($number);
}

/**
 * Time ago format
 */
function timeAgo($datetime) {
    $timestamp = strtotime($datetime);
    $diff = time() - $timestamp;
    
    if ($diff < 60) {
        return 'just now';
    } elseif ($diff < 3600) {
        $mins = floor($diff / 60);
        return $mins . ' min' . ($mins > 1 ? 's' : '') . ' ago';
    } elseif ($diff < 86400) {
        $hours = floor($diff / 3600);
        return $hours . ' hour' . ($hours > 1 ? 's' : '') . ' ago';
    } elseif ($diff < 604800) {
        $days = floor($diff / 86400);
        return $days . ' day' . ($days > 1 ? 's' : '') . ' ago';
    } elseif ($diff < 2592000) {
        $weeks = floor($diff / 604800);
        return $weeks . ' week' . ($weeks > 1 ? 's' : '') . ' ago';
    } elseif ($diff < 31536000) {
        $months = floor($diff / 2592000);
        return $months . ' month' . ($months > 1 ? 's' : '') . ' ago';
    } else {
        $years = floor($diff / 31536000);
        return $years . ' year' . ($years > 1 ? 's' : '') . ' ago';
    }
}

/**
 * Format duration in seconds to MM:SS
 */
function formatDuration($seconds) {
    $minutes = floor($seconds / 60);
    $seconds = $seconds % 60;
    return sprintf('%d:%02d', $minutes, $seconds);
}

/**
 * Format file size
 */
function formatFileSize($bytes) {
    $units = ['B', 'KB', 'MB', 'GB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= pow(1024, $pow);
    return round($bytes, 2) . ' ' . $units[$pow];
}

/**
 * Paginate results
 */
function paginate($total, $page = 1, $perPage = POSTS_PER_PAGE) {
    $page = max(1, $page);
    $offset = ($page - 1) * $perPage;
    $totalPages = ceil($total / $perPage);
    
    return [
        'page' => $page,
        'per_page' => $perPage,
        'total' => $total,
        'total_pages' => $totalPages,
        'offset' => $offset,
        'has_more' => $page < $totalPages
    ];
}

/**
 * Generate thumbnail from video
 */
function generateVideoThumbnail($videoPath, $thumbnailPath, $time = 1) {
    // This requires FFmpeg to be installed on the server
    // For shared hosting, you might need an alternative approach
    if (!function_exists('exec')) {
        return false;
    }
    
    $ffmpeg = '/usr/bin/ffmpeg'; // Adjust path as needed
    $cmd = "{$ffmpeg} -i {$videoPath} -ss {$time} -vframes 1 {$thumbnailPath} 2>&1";
    
    exec($cmd, $output, $returnCode);
    return $returnCode === 0 && file_exists($thumbnailPath);
}

/**
 * Get video duration
 */
function getVideoDuration($videoPath) {
    // This requires FFmpeg to be installed
    if (!function_exists('exec')) {
        return 0;
    }
    
    $ffprobe = '/usr/bin/ffprobe'; // Adjust path as needed
    $cmd = "{$ffprobe} -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 {$videoPath} 2>&1";
    
    exec($cmd, $output);
    return isset($output[0]) ? (int) $output[0] : 0;
}

/**
 * Get audio duration
 */
function getAudioDuration($audioPath) {
    return getVideoDuration($audioPath); // Same method works for audio
}

/**
 * Validate and sanitize pagination parameters
 */
function getPaginationParams() {
    $page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
    $perPage = isset($_GET['per_page']) ? min(100, max(1, (int) $_GET['per_page'])) : POSTS_PER_PAGE;
    
    return ['page' => $page, 'per_page' => $perPage];
}

/**
 * Check if request is AJAX
 */
function isAjaxRequest() {
    return !empty($_SERVER['HTTP_X_REQUESTED_WITH']) && 
           strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest';
}

/**
 * Redirect to URL
 */
function redirect($url, $statusCode = 302) {
    header("Location: {$url}", true, $statusCode);
    exit;
}

/**
 * Get current URL
 */
function getCurrentURL() {
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
    return $protocol . '://' . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI'];
}

/**
 * Generate random color for avatar background
 */
function generateAvatarColor($string) {
    $colors = [
        '#ff0050', '#00f2fe', '#ff6b6b', '#4ecdc4', '#45b7d1',
        '#f9ca24', '#6c5ce7', '#00b894', '#fd79a8', '#fdcb6e'
    ];
    
    $index = ord($string[0]) % count($colors);
    return $colors[$index];
}

/**
 * Truncate text with ellipsis
 */
function truncateText($text, $length = 100, $suffix = '...') {
    if (mb_strlen($text) <= $length) {
        return $text;
    }
    return mb_substr($text, 0, $length) . $suffix;
}

/**
 * Clean filename for storage
 */
function cleanFilename($filename) {
    $filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
    return substr($filename, 0, 200);
}

/**
 * Check if file is image
 */
function isImage($mimeType) {
    return in_array($mimeType, ALLOWED_IMAGE_TYPES);
}

/**
 * Check if file is video
 */
function isVideo($mimeType) {
    return in_array($mimeType, ALLOWED_VIDEO_TYPES);
}

/**
 * Check if file is audio
 */
function isAudio($mimeType) {
    return in_array($mimeType, ALLOWED_MUSIC_TYPES);
}

/**
 * Send notification to user
 */
function sendNotification($userId, $type, $title, $message, $link = null) {
    $db = Database::getInstance();
    return $db->insert('notifications', [
        'user_id' => $userId,
        'type' => $type,
        'title' => $title,
        'message' => $message,
        'link' => $link
    ]);
}

/**
 * Update content counters (views, likes, comments, shares)
 */
function updateContentCounter($contentId, $field, $increment = 1) {
    $db = Database::getInstance();
    $db->query(
        "UPDATE content SET {$field} = {$field} + ? WHERE id = ?",
        [$increment, $contentId]
    );
}

/**
 * Update user profile counters
 */
function updateProfileCounter($userId, $field, $increment = 1) {
    $db = Database::getInstance();
    $db->query(
        "UPDATE user_profiles SET {$field} = {$field} + ? WHERE user_id = ?",
        [$increment, $userId]
    );
}

/**
 * Get file extension from MIME type
 */
function getExtensionFromMime($mimeType) {
    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp',
        'video/mp4' => 'mp4',
        'video/mpeg' => 'mpeg',
        'video/quicktime' => 'mov',
        'video/x-msvideo' => 'avi',
        'audio/mpeg' => 'mp3',
        'audio/mp3' => 'mp3',
        'audio/wav' => 'wav',
        'audio/ogg' => 'ogg'
    ];
    
    return $mimeMap[$mimeType] ?? 'bin';
}

