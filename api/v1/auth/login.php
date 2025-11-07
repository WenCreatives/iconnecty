<?php
/**
 * User Login API Endpoint
 * POST /api/v1/auth/login.php
 */

require_once '../../../includes/config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Get JSON input
$input = getJSONInput();

// Validate required fields
if (empty($input['identifier']) || empty($input['password'])) {
    sendJSON(['success' => false, 'error' => 'Identifier and password are required'], HTTP_UNPROCESSABLE_ENTITY);
}

// Verify CSRF token if provided
if (isset($input['csrf_token']) && !Security::verifyCSRFToken($input['csrf_token'])) {
    sendJSON(['success' => false, 'error' => 'Invalid CSRF token'], HTTP_FORBIDDEN);
}

// Sanitize identifier (email, username, or phone)
$identifier = Security::sanitize($input['identifier']);
$password = $input['password'];

try {
    $result = $auth->login($identifier, $password);

    if ($result['success']) {
        sendJSON($result, HTTP_OK);
    }

    sendJSON($result, HTTP_UNAUTHORIZED);
} catch (Throwable $e) {
    logMessage('Login error: ' . $e->getMessage(), 'error');
    sendJSON([
        'success' => false,
        'error' => APP_DEBUG ? $e->getMessage() : 'An unexpected error occurred while processing the login request.'
    ], HTTP_INTERNAL_SERVER_ERROR);
}

