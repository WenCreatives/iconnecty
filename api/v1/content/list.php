<?php
/**
 * List Content API Endpoint
 * GET /api/v1/content/list.php
 */

require_once '../../../includes/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

function buildBaseUrl() {
    $appUrl = rtrim(APP_URL, '/');
    return preg_replace('#/public$#', '', $appUrl);
}

function buildAbsoluteUrl($path) {
    if (!$path) {
        return null;
    }

    if (preg_match('#^https?://#i', $path)) {
        return $path;
    }

    $base = buildBaseUrl();
    if ($path[0] === '/') {
        return $base . $path;
    }

    return $base . '/' . $path;
}

$typeParam = isset($_GET['type']) ? strtolower(trim($_GET['type'])) : 'all';
$page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
$perPage = isset($_GET['per_page']) ? max(1, min(50, (int) $_GET['per_page'])) : POSTS_PER_PAGE;

$validTypes = [CONTENT_TYPE_VIDEO, CONTENT_TYPE_MUSIC];
$contentType = in_array($typeParam, $validTypes, true) ? $typeParam : 'all';

$db = Database::getInstance();

$whereClauses = ['c.status = ?'];
$params = [CONTENT_STATUS_ACTIVE];

if ($contentType !== 'all') {
    $whereClauses[] = 'c.type = ?';
    $params[] = $contentType;
}

$whereSql = 'WHERE ' . implode(' AND ', $whereClauses);

$total = (int) $db->fetchColumn("SELECT COUNT(*) FROM content c {$whereSql}", $params);
$pagination = paginate($total, $page, $perPage);

// Ensure LIMIT/OFFSET appended params are integers
$paramsWithPagination = array_merge($params, [$pagination['per_page'], $pagination['offset']]);

$sql = "SELECT 
            c.id,
            c.user_id,
            c.type,
            c.title,
            c.description,
            c.file_path,
            c.thumbnail_path,
            c.duration,
            c.file_size,
            c.is_paid,
            c.price,
            c.allow_repost,
            c.allow_comments,
            c.views_count,
            c.likes_count,
            c.comments_count,
            c.shares_count,
            c.status,
            c.created_at,
            c.updated_at,
            u.username AS artist_username,
            p.display_name AS artist_display_name,
            p.profile_picture AS artist_profile_picture,
            p.bio AS artist_bio,
            p.followers_count AS artist_followers_count
        FROM content c
        JOIN users u ON c.user_id = u.id
        LEFT JOIN user_profiles p ON c.user_id = p.user_id
        {$whereSql}
        ORDER BY c.created_at DESC
        LIMIT ? OFFSET ?";

$rows = $db->fetchAll($sql, $paramsWithPagination);

$baseUrl = buildBaseUrl();
$data = [];

foreach ($rows as $row) {
    $artistName = $row['artist_display_name'] ?: $row['artist_username'];
    $artistPicture = buildAbsoluteUrl($row['artist_profile_picture']);

    $fileUrl = buildAbsoluteUrl($row['file_path']);
    $thumbnailUrl = buildAbsoluteUrl($row['thumbnail_path']);

    $data[] = [
        'id' => (int) $row['id'],
        'user_id' => (int) $row['user_id'],
        'type' => $row['type'],
        'title' => $row['title'],
        'description' => $row['description'],
        'genre' => $row['type'] === CONTENT_TYPE_MUSIC ? $row['description'] : null,
        'file_path' => $row['file_path'],
        'file_url' => $fileUrl,
        'thumbnail_path' => $row['thumbnail_path'],
        'thumbnail_url' => $thumbnailUrl,
        'duration' => (int) $row['duration'],
        'file_size' => (int) $row['file_size'],
        'is_paid' => (bool) $row['is_paid'],
        'price' => (float) $row['price'],
        'allow_repost' => (bool) $row['allow_repost'],
        'allow_comments' => (bool) $row['allow_comments'],
        'views_count' => (int) $row['views_count'],
        'likes_count' => (int) $row['likes_count'],
        'comments_count' => (int) $row['comments_count'],
        'shares_count' => (int) $row['shares_count'],
        'status' => $row['status'],
        'created_at' => $row['created_at'],
        'updated_at' => $row['updated_at'],
        'artist_name' => $artistName,
        'artist_profile_picture' => $artistPicture,
        'artist_followers_count' => (int) ($row['artist_followers_count'] ?? 0),
        'artist_bio' => $row['artist_bio']
    ];
}

sendJSON([
    'success' => true,
    'data' => $data,
    'pagination' => [
        'page' => $pagination['page'],
        'per_page' => $pagination['per_page'],
        'total' => $pagination['total'],
        'total_pages' => $pagination['total_pages'],
        'has_more' => $pagination['has_more']
    ]
]);

