<?php
/**
 * Upload Profile Picture API Endpoint
 * POST /api/v1/users/upload-profile-picture.php
 */

// Start output buffering to prevent any unwanted output from breaking JSON response
ob_start();

// Disable error display for clean JSON output (errors will still be logged)
ini_set('display_errors', 0);

require_once '../../../includes/config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Require authentication
$auth->requireAuth();

// Get current user
$user = $auth->getCurrentUser();
if (!$user) {
    sendJSON(['success' => false, 'error' => 'User not found'], HTTP_NOT_FOUND);
}

// Check if file was uploaded
if (!isset($_FILES['profile_picture']) || $_FILES['profile_picture']['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE => 'File exceeds upload_max_filesize directive',
        UPLOAD_ERR_FORM_SIZE => 'File exceeds MAX_FILE_SIZE directive',
        UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
        UPLOAD_ERR_NO_FILE => 'No file was uploaded',
        UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
        UPLOAD_ERR_EXTENSION => 'File upload stopped by extension'
    ];
    $error = $_FILES['profile_picture']['error'] ?? UPLOAD_ERR_NO_FILE;
    $errorMsg = $errorMessages[$error] ?? 'Unknown upload error';
    sendJSON(['success' => false, 'error' => 'Upload failed: ' . $errorMsg], HTTP_BAD_REQUEST);
}

$file = $_FILES['profile_picture'];

// Validate file type
$allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes)) {
    sendJSON(['success' => false, 'error' => 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'], HTTP_BAD_REQUEST);
}

// Validate file size (max 5MB)
$maxSize = 5 * 1024 * 1024; // 5MB in bytes
if ($file['size'] > $maxSize) {
    sendJSON(['success' => false, 'error' => 'File size exceeds 5MB limit.'], HTTP_BAD_REQUEST);
}

// Validate image dimensions (optional security check)
$imageInfo = getimagesize($file['tmp_name']);
if ($imageInfo === false) {
    sendJSON(['success' => false, 'error' => 'Invalid image file.'], HTTP_BAD_REQUEST);
}

// Create uploads directory structure if it doesn't exist
$uploadBaseDir = dirname(__DIR__, 3) . '/uploads/profiles';
if (!is_dir($uploadBaseDir)) {
    if (!mkdir($uploadBaseDir, 0777, true)) {
        logMessage("Failed to create uploads directory: {$uploadBaseDir}", 'error');
        sendJSON(['success' => false, 'error' => 'Failed to create upload directory.'], HTTP_INTERNAL_SERVER_ERROR);
    }
    chmod($uploadBaseDir, 0777);
}

// Create user-specific directory
$userUploadDir = $uploadBaseDir . '/' . $user['id'];
if (!is_dir($userUploadDir)) {
    if (!mkdir($userUploadDir, 0777, true)) {
        logMessage("Failed to create user upload directory: {$userUploadDir}", 'error');
        sendJSON(['success' => false, 'error' => 'Failed to create user directory.'], HTTP_INTERNAL_SERVER_ERROR);
    }
    chmod($userUploadDir, 0777);
}

// Check if directory is writable
if (!is_writable($userUploadDir)) {
    // Try to fix permissions
    chmod($userUploadDir, 0777);
    if (!is_writable($userUploadDir)) {
        logMessage("User upload directory is not writable: {$userUploadDir}", 'error');
        sendJSON(['success' => false, 'error' => 'Upload directory is not writable. Please contact administrator.'], HTTP_INTERNAL_SERVER_ERROR);
    }
}

// Generate unique filename
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$extension = strtolower($extension);
$filename = 'profile_' . time() . '_' . uniqid() . '.' . $extension;
$filePath = $userUploadDir . '/' . $filename;

// Move uploaded file
if (!move_uploaded_file($file['tmp_name'], $filePath)) {
    $errorDetails = [
        'tmp_name' => $file['tmp_name'],
        'target' => $filePath,
        'tmp_exists' => file_exists($file['tmp_name']),
        'dir_writable' => is_writable($userUploadDir),
        'php_error' => error_get_last()
    ];
    logMessage("Failed to move uploaded profile picture for user {$user['id']}: " . json_encode($errorDetails), 'error');
    sendJSON(['success' => false, 'error' => 'Failed to save uploaded file. Please check directory permissions.'], HTTP_INTERNAL_SERVER_ERROR);
}

// Set proper permissions on uploaded file
chmod($filePath, 0644);

// Generate relative URL path for database storage
$relativePath = '/uploads/profiles/' . $user['id'] . '/' . $filename;

// Get old profile picture path to delete it later
$db = Database::getInstance();
$oldProfile = $db->fetchOne(
    "SELECT profile_picture FROM user_profiles WHERE user_id = ?",
    [$user['id']]
);

try {
    // Update database with new profile picture path
    $db->update(
        'user_profiles',
        ['profile_picture' => $relativePath],
        'user_id = ?',
        [$user['id']]
    );

    // Delete old profile picture if it exists and is not a placeholder
    if ($oldProfile && $oldProfile['profile_picture'] && strpos($oldProfile['profile_picture'], 'https://') !== 0) {
        $oldFilePath = dirname(__DIR__, 3) . $oldProfile['profile_picture'];
        if (file_exists($oldFilePath)) {
            @unlink($oldFilePath); // Suppress errors if file doesn't exist
        }
    }

    // Get updated user data
    $updatedUser = $auth->getCurrentUser();

    sendJSON([
        'success' => true,
        'message' => 'Profile picture uploaded successfully',
        'profile_picture' => $relativePath,
        'user' => $updatedUser
    ], HTTP_OK);

} catch (Exception $e) {
    // Delete uploaded file if database update fails
    if (file_exists($filePath)) {
        @unlink($filePath);
    }
    logMessage("Profile picture upload error: " . $e->getMessage(), 'error');
    sendJSON(['success' => false, 'error' => 'Failed to update profile picture'], HTTP_INTERNAL_SERVER_ERROR);
}
