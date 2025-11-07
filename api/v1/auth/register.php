<?php
/**
 * User Registration API Endpoint
 * POST /api/v1/auth/register.php
 */

require_once '../../../includes/config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Get JSON input
$input = getJSONInput();

// Validate required fields
$requiredFields = ['username', 'email', 'phone', 'password'];
foreach ($requiredFields as $field) {
    if (empty($input[$field])) {
        sendJSON(['success' => false, 'error' => "Field '{$field}' is required"], HTTP_UNPROCESSABLE_ENTITY);
    }
}

// Verify CSRF token if provided
if (isset($input['csrf_token']) && !Security::verifyCSRFToken($input['csrf_token'])) {
    sendJSON(['success' => false, 'error' => 'Invalid CSRF token'], HTTP_FORBIDDEN);
}

// Sanitize inputs
$username = Security::sanitize($input['username']);
$email = Security::sanitize($input['email']);
$phone = Security::sanitize($input['phone']);
$password = $input['password']; // Don't sanitize password

// Register user
$result = $auth->register($username, $email, $phone, $password);

if ($result['success']) {
    // Auto-login after registration
    $loginResult = $auth->login($email, $password);
    
    if ($loginResult['success']) {
        sendJSON([
            'success' => true,
            'message' => 'Registration successful',
            'user' => $loginResult['user']
        ], HTTP_CREATED);
    } else {
        sendJSON($result, HTTP_CREATED);
    }
} else {
    $statusCode = isset($result['error']) && strpos($result['error'], 'already') !== false 
        ? HTTP_UNPROCESSABLE_ENTITY 
        : HTTP_BAD_REQUEST;
    sendJSON($result, $statusCode);
}

