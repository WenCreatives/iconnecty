<?php
/**
 * Password Reset API Endpoint
 * POST /api/v1/auth/reset-password.php
 */

require_once '../../../includes/config.php';

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJSON(['success' => false, 'error' => 'Method not allowed'], HTTP_BAD_REQUEST);
}

// Get JSON input
$input = getJSONInput();

// Check if this is a reset request or password change
if (isset($input['email']) && !isset($input['token'])) {
    // Request password reset
    if (empty($input['email'])) {
        sendJSON(['success' => false, 'error' => 'Email is required'], HTTP_UNPROCESSABLE_ENTITY);
    }
    
    $email = Security::sanitize($input['email']);
    $result = $auth->requestPasswordReset($email);
    sendJSON($result, HTTP_OK);
    
} elseif (isset($input['token']) && isset($input['password'])) {
    // Reset password with token
    if (empty($input['token']) || empty($input['password'])) {
        sendJSON(['success' => false, 'error' => 'Token and new password are required'], HTTP_UNPROCESSABLE_ENTITY);
    }
    
    $token = $input['token'];
    $password = $input['password'];
    
    $result = $auth->resetPassword($token, $password);
    
    if ($result['success']) {
        sendJSON($result, HTTP_OK);
    } else {
        sendJSON($result, HTTP_BAD_REQUEST);
    }
} else {
    sendJSON(['success' => false, 'error' => 'Invalid request'], HTTP_BAD_REQUEST);
}

