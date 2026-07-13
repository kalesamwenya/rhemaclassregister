<?php
require_once __DIR__ . '/../config/Api.php';

try {
    $db = getDBConnection();

    // Using a prepared statement is safer even for simple SELECTs
    $stmt = $db->prepare('SELECT id, student_id, name, course, date, time, is_read FROM payment_alerts ORDER BY id DESC LIMIT 50');
    $stmt->execute();

    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendJson([
        'success' => true,
        'count' => count($results),
        'data' => $results
    ]);

} catch (PDOException $e) {
    // Log the actual error for debugging, but send a generic message to the client
    error_log("Database Error: " . $e->getMessage());
    sendJson(['success' => false, 'message' => 'An error occurred while fetching alerts.'], 500);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => 'Internal Server Error'], 500);
}