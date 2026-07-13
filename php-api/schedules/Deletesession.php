<?php
require_once __DIR__ . '/../config/Api.php';

// Deletes a single class meeting (e.g. it was cancelled) without touching
// the course, its roster, or any other sessions.
$data = readJsonInput();
$id = $data['id'] ?? $_GET['id'] ?? null;
if (!$id) sendJson(['success' => false, 'message' => 'Session ID required'], 400);

try {
    $stmt = getDBConnection()->prepare("DELETE FROM course_sessions WHERE id = :id");
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() === 0) {
        sendJson(['success' => false, 'message' => 'Session not found'], 404);
    }

    sendJson(['success' => true, 'message' => 'Session deleted']);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}