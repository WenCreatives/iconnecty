<?php
/**
 * User Logout API Endpoint
 * POST /api/v1/auth/logout.php
 */

require_once '../../../includes/config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Logout user
$result = $auth->logout();
sendJSON($result, HTTP_OK);

