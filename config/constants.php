<?php
/**
 * Application Constants
 */

// User Statuses
define('USER_STATUS_ACTIVE', 'active');
define('USER_STATUS_SUSPENDED', 'suspended');
define('USER_STATUS_BANNED', 'banned');
define('USER_STATUS_DELETED', 'deleted');

// Content Types
define('CONTENT_TYPE_VIDEO', 'video');
define('CONTENT_TYPE_MUSIC', 'music');
define('CONTENT_TYPE_REEL', 'reel');

// Content Statuses
define('CONTENT_STATUS_PROCESSING', 'processing');
define('CONTENT_STATUS_ACTIVE', 'active');
define('CONTENT_STATUS_REPORTED', 'reported');
define('CONTENT_STATUS_REMOVED', 'removed');

// Interaction Types
define('INTERACTION_TYPE_LIKE', 'like');
define('INTERACTION_TYPE_VIEW', 'view');
define('INTERACTION_TYPE_SHARE', 'share');
define('INTERACTION_TYPE_REPOST', 'repost');

// Transaction Types
define('TRANSACTION_TYPE_DEPOSIT', 'deposit');
define('TRANSACTION_TYPE_WITHDRAWAL', 'withdrawal');
define('TRANSACTION_TYPE_PURCHASE', 'purchase');
define('TRANSACTION_TYPE_EARNING', 'earning');
define('TRANSACTION_TYPE_REFUND', 'refund');

// Transaction Statuses
define('TRANSACTION_STATUS_PENDING', 'pending');
define('TRANSACTION_STATUS_COMPLETED', 'completed');
define('TRANSACTION_STATUS_FAILED', 'failed');
define('TRANSACTION_STATUS_CANCELLED', 'cancelled');

// Notification Types
define('NOTIFICATION_TYPE_FOLLOW', 'follow');
define('NOTIFICATION_TYPE_LIKE', 'like');
define('NOTIFICATION_TYPE_COMMENT', 'comment');
define('NOTIFICATION_TYPE_PURCHASE', 'purchase');
define('NOTIFICATION_TYPE_WITHDRAWAL', 'withdrawal');
define('NOTIFICATION_TYPE_SYSTEM', 'system');

// Report Types
define('REPORT_TYPE_CONTENT', 'content');
define('REPORT_TYPE_USER', 'user');
define('REPORT_TYPE_COMMENT', 'comment');

// Report Statuses
define('REPORT_STATUS_PENDING', 'pending');
define('REPORT_STATUS_REVIEWING', 'reviewing');
define('REPORT_STATUS_RESOLVED', 'resolved');
define('REPORT_STATUS_DISMISSED', 'dismissed');

// Payment Methods
define('PAYMENT_METHOD_MTN', 'mtn');
define('PAYMENT_METHOD_AIRTEL', 'airtel');
define('PAYMENT_METHOD_WALLET', 'wallet');

// HTTP Response Codes
define('HTTP_OK', 200);
define('HTTP_CREATED', 201);
define('HTTP_BAD_REQUEST', 400);
define('HTTP_UNAUTHORIZED', 401);
define('HTTP_FORBIDDEN', 403);
define('HTTP_NOT_FOUND', 404);
define('HTTP_UNPROCESSABLE_ENTITY', 422);
define('HTTP_TOO_MANY_REQUESTS', 429);
define('HTTP_INTERNAL_SERVER_ERROR', 500);

// Hate Speech Keywords (can be extended)
define('HATE_SPEECH_KEYWORDS', [
    'hate', 'kill', 'stupid', 'idiot', 'ugly', 'fool', 'dumb'
]);

