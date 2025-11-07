<?php
/**
 * Update User Profile API Endpoint
 * POST /api/v1/users/update.php
 */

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

// Get JSON input
$input = getJSONInput();

// Initialize update data
$updateData = [];
$db = Database::getInstance();

try {
    // Build update query for user_profiles table
    $profileUpdates = [];
    $validProfileFields = [
        'display_name', 'bio', 'profile_picture', 'cover_image', 'country', 'comments_disabled'
    ];
    
    foreach ($validProfileFields as $field) {
        if (isset($input[$field])) {
            $profileUpdates[$field] = Security::sanitize($input[$field]);
        }
    }
    
    // Update profile if there are changes
    if (!empty($profileUpdates)) {
        // Special handling for comments_disabled (convert from bool to int)
        if (isset($profileUpdates['comments_disabled'])) {
            $profileUpdates['comments_disabled'] = $profileUpdates['comments_disabled'] ? 1 : 0;
        }
        
        $db->update(
            'user_profiles',
            $profileUpdates,
            'user_id = ?',
            [$user['id']]
        );
    }
    
    // Get updated user data
    $updatedUser = $auth->getCurrentUser();
    
    sendJSON([
        'success' => true,
        'message' => 'Profile updated successfully',
        'user' => $updatedUser
    ], HTTP_OK);
    
} catch (Exception $e) {
    logMessage("Profile update error: " . $e->getMessage(), 'error');
    sendJSON(['success' => false, 'error' => 'Failed to update profile'], HTTP_INTERNAL_SERVER_ERROR);
}

