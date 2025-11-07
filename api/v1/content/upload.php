<?php
/**
 * Content Upload API Endpoint
 * POST /api/v1/content/upload.php
 */

require_once '../../../includes/config.php';

// Helper to normalize boolean values from form inputs
function parseBoolean($value, $default = false) {
    if ($value === null) {
        return $default ? 1 : 0;
    }

    if (is_bool($value)) {
        return $value ? 1 : 0;
    }

    $value = strtolower(trim((string) $value));
    return in_array($value, ['1', 'true', 'on', 'yes'], true) ? 1 : 0;
}

// Helper to ensure directories exist
function ensureDirectory($path) {
    if (!is_dir($path)) {
        mkdir($path, 0755, true);
    }
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Require authentication
$auth->requireAuth();

$user = $auth->getCurrentUser();
if (!$user) {
    sendJSON(['success' => false, 'error' => 'User not found'], HTTP_NOT_FOUND);
}

$type = isset($_POST['type']) ? strtolower(trim($_POST['type'])) : '';
$title = isset($_POST['title']) ? trim($_POST['title']) : '';
$description = isset($_POST['description']) ? trim($_POST['description']) : '';
$genre = isset($_POST['genre']) ? trim($_POST['genre']) : '';
$allowRepost = parseBoolean($_POST['allow_repost'] ?? 1, true);
$allowComments = parseBoolean($_POST['allow_comments'] ?? 1, true);
$isPaid = parseBoolean($_POST['is_paid'] ?? 0, false);
$price = isset($_POST['price']) ? floatval($_POST['price']) : 0.00;

if (!in_array($type, [CONTENT_TYPE_VIDEO, CONTENT_TYPE_MUSIC], true)) {
    sendJSON(['success' => false, 'error' => 'Invalid content type'], HTTP_UNPROCESSABLE_ENTITY);
}

if ($title === '') {
    sendJSON(['success' => false, 'error' => 'Title is required'], HTTP_UNPROCESSABLE_ENTITY);
}

if ($type === CONTENT_TYPE_MUSIC && $genre === '') {
    sendJSON(['success' => false, 'error' => 'Genre is required for music uploads'], HTTP_UNPROCESSABLE_ENTITY);
}

if (!isset($_FILES['content_file']) || $_FILES['content_file']['error'] !== UPLOAD_ERR_OK) {
    sendJSON(['success' => false, 'error' => 'Please provide a valid file to upload'], HTTP_UNPROCESSABLE_ENTITY);
}

$file = $_FILES['content_file'];

// Validate file size
if ($file['size'] > UPLOAD_MAX_FILE_SIZE) {
    sendJSON(['success' => false, 'error' => 'File exceeds maximum allowed size'], HTTP_BAD_REQUEST);
}

if ($type === CONTENT_TYPE_VIDEO && $file['size'] > UPLOAD_MAX_VIDEO_SIZE) {
    sendJSON(['success' => false, 'error' => 'Video exceeds maximum allowed size'], HTTP_BAD_REQUEST);
}

if ($type === CONTENT_TYPE_MUSIC && $file['size'] > UPLOAD_MAX_MUSIC_SIZE) {
    sendJSON(['success' => false, 'error' => 'Music file exceeds maximum allowed size'], HTTP_BAD_REQUEST);
}

// Validate MIME type
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if ($type === CONTENT_TYPE_VIDEO && !in_array($mimeType, ALLOWED_VIDEO_TYPES, true)) {
    sendJSON(['success' => false, 'error' => 'Invalid video format. Allowed: MP4, MPEG, MOV, AVI'], HTTP_BAD_REQUEST);
}

if ($type === CONTENT_TYPE_MUSIC && !in_array($mimeType, ALLOWED_MUSIC_TYPES, true)) {
    sendJSON(['success' => false, 'error' => 'Invalid audio format. Allowed: MP3, WAV, OGG'], HTTP_BAD_REQUEST);
}

$baseUploadDir = $type === CONTENT_TYPE_VIDEO ? VIDEO_UPLOAD_PATH : MUSIC_UPLOAD_PATH;
$relativeDir = $type === CONTENT_TYPE_VIDEO ? 'videos' : 'music';

// Ensure user-specific directory exists
$userUploadDir = $baseUploadDir . $user['id'] . '/';
ensureDirectory($userUploadDir);

$extension = getExtensionFromMime($mimeType);
$filename = time() . '_' . bin2hex(random_bytes(4)) . '_' . cleanFilename(pathinfo($file['name'], PATHINFO_FILENAME)) . '.' . $extension;
$targetPath = $userUploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    logMessage("Failed to move uploaded {$type} file for user {$user['id']}", 'error');
    sendJSON(['success' => false, 'error' => 'Failed to save uploaded file'], HTTP_INTERNAL_SERVER_ERROR);
}

$relativeFilePath = "/uploads/{$relativeDir}/{$user['id']}/{$filename}";
$fileUrl = UPLOAD_URL . "{$relativeDir}/{$user['id']}/{$filename}";

$thumbnailRelativePath = null;
$thumbnailUrl = null;

// Handle thumbnail / cover image for music and video
if ($type === CONTENT_TYPE_MUSIC) {
    if (!isset($_FILES['cover_image']) || $_FILES['cover_image']['error'] !== UPLOAD_ERR_OK) {
        // Delete uploaded file before returning error
        @unlink($targetPath);
        sendJSON(['success' => false, 'error' => 'Cover image is required for music uploads'], HTTP_UNPROCESSABLE_ENTITY);
    }

    $cover = $_FILES['cover_image'];

    if ($cover['size'] > UPLOAD_MAX_IMAGE_SIZE) {
        @unlink($targetPath);
        sendJSON(['success' => false, 'error' => 'Cover image exceeds maximum allowed size'], HTTP_BAD_REQUEST);
    }

    $coverFinfo = finfo_open(FILEINFO_MIME_TYPE);
    $coverMime = finfo_file($coverFinfo, $cover['tmp_name']);
    finfo_close($coverFinfo);

    if (!in_array($coverMime, ALLOWED_IMAGE_TYPES, true)) {
        @unlink($targetPath);
        sendJSON(['success' => false, 'error' => 'Invalid cover image format. Allowed: JPG, PNG, GIF, WEBP'], HTTP_BAD_REQUEST);
    }

    $coverDir = $userUploadDir . 'covers/';
    ensureDirectory($coverDir);

    $coverExtension = getExtensionFromMime($coverMime);
    $coverFilename = time() . '_' . bin2hex(random_bytes(4)) . '_cover.' . $coverExtension;
    $coverPath = $coverDir . $coverFilename;

    if (!move_uploaded_file($cover['tmp_name'], $coverPath)) {
        @unlink($targetPath);
        sendJSON(['success' => false, 'error' => 'Failed to save cover image'], HTTP_INTERNAL_SERVER_ERROR);
    }

    $thumbnailRelativePath = "/uploads/{$relativeDir}/{$user['id']}/covers/{$coverFilename}";
    $thumbnailUrl = UPLOAD_URL . "{$relativeDir}/{$user['id']}/covers/{$coverFilename}";
} else {
    // Attempt to generate thumbnail for videos (if ffmpeg available)
    $thumbnailDir = $userUploadDir . 'thumbnails/';
    ensureDirectory($thumbnailDir);

    $thumbnailFilename = pathinfo($filename, PATHINFO_FILENAME) . '.jpg';
    $thumbnailPath = $thumbnailDir . $thumbnailFilename;

    if (generateVideoThumbnail($targetPath, $thumbnailPath)) {
        $thumbnailRelativePath = "/uploads/{$relativeDir}/{$user['id']}/thumbnails/{$thumbnailFilename}";
        $thumbnailUrl = UPLOAD_URL . "{$relativeDir}/{$user['id']}/thumbnails/{$thumbnailFilename}";
    }
}

// Determine duration (best effort)
$duration = 0;
if ($type === CONTENT_TYPE_VIDEO) {
    $duration = getVideoDuration($targetPath);
} else {
    $duration = getAudioDuration($targetPath);
}

// Ensure paid content has price
if ($isPaid && $price <= 0) {
    $price = PAID_CONTENT_PRICE;
}

$db = Database::getInstance();

try {
    $db->beginTransaction();

    $contentData = [
        'user_id' => $user['id'],
        'type' => $type,
        'title' => $title,
        'description' => $type === CONTENT_TYPE_MUSIC ? $genre : $description,
        'file_path' => $relativeFilePath,
        'thumbnail_path' => $thumbnailRelativePath,
        'duration' => $duration,
        'file_size' => filesize($targetPath),
        'is_paid' => $isPaid,
        'price' => $isPaid ? $price : 0.00,
        'allow_repost' => $allowRepost,
        'allow_comments' => $allowComments,
        'status' => CONTENT_STATUS_ACTIVE
    ];

    $contentId = $db->insert('content', $contentData);

    // Update user's post count
    updateProfileCounter($user['id'], 'posts_count', 1);

    $db->commit();

    // Prepare response data
    $responseContent = [
        'id' => (int) $contentId,
        'user_id' => (int) $user['id'],
        'type' => $type,
        'title' => $title,
        'description' => $type === CONTENT_TYPE_VIDEO ? $description : '',
        'genre' => $type === CONTENT_TYPE_MUSIC ? $genre : null,
        'file_path' => $relativeFilePath,
        'file_url' => $fileUrl,
        'thumbnail_path' => $thumbnailRelativePath,
        'thumbnail_url' => $thumbnailUrl,
        'duration' => $duration,
        'file_size' => filesize($targetPath),
        'is_paid' => (bool) $isPaid,
        'price' => $isPaid ? $price : 0.00,
        'allow_repost' => (bool) $allowRepost,
        'allow_comments' => (bool) $allowComments,
        'status' => CONTENT_STATUS_ACTIVE,
        'created_at' => date('Y-m-d H:i:s')
    ];

    if ($type === CONTENT_TYPE_VIDEO && !$thumbnailUrl) {
        $responseContent['thumbnail_url'] = null;
    }

    $updatedUser = $auth->getCurrentUser();

    sendJSON([
        'success' => true,
        'message' => ucfirst($type) . ' uploaded successfully',
        'content' => $responseContent,
        'user' => $updatedUser
    ], HTTP_CREATED);

} catch (Exception $e) {
    $db->rollback();

    // Cleanup uploaded files if database operation failed
    if (isset($targetPath) && file_exists($targetPath)) {
        @unlink($targetPath);
    }
    if (!empty($thumbnailRelativePath)) {
        $thumbAbsolute = dirname(__DIR__, 3) . $thumbnailRelativePath;
        if (file_exists($thumbAbsolute)) {
            @unlink($thumbAbsolute);
        }
    }

    logMessage('Content upload error: ' . $e->getMessage(), 'error');
    sendJSON(['success' => false, 'error' => 'Failed to upload content'], HTTP_INTERNAL_SERVER_ERROR);
}

