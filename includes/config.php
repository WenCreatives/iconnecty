<?php
/**
 * Main Configuration Loader
 * This file loads all configuration and initializes the application
 */

// Load configuration files first (before session start)
$configFile = dirname(__DIR__) . '/config/config.php';

if (!file_exists($configFile)) {
    // Use example config if config.php doesn't exist (development)
    $configFile = dirname(__DIR__) . '/config/config.example.php';
    if (!file_exists($configFile)) {
        die('Configuration file not found. Please create config/config.php from config.example.php');
    }
}

require_once $configFile;
require_once dirname(__DIR__) . '/config/constants.php';

// Start session if not already started (after config is loaded)
if (session_status() === PHP_SESSION_NONE) {
    session_name(defined('SESSION_NAME') ? SESSION_NAME : 'iconnect_session');
    session_start();
}


// Load core classes
require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Security.php';
require_once __DIR__ . '/Auth.php';
require_once __DIR__ . '/helpers.php';

// Initialize global instances
$db = Database::getInstance();
$auth = new Auth();

// Set default timezone
date_default_timezone_set('Africa/Lusaka');

// Function to autoload additional classes when needed
spl_autoload_register(function ($className) {
    $file = __DIR__ . '/' . $className . '.php';
    if (file_exists($file)) {
        require_once $file;
    }
});

