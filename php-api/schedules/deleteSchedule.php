<?php
require_once __DIR__ . '/../config/Api.php';

// Deletes an entire course: its sessions and its roster (enrollments) go
// with it. To remove a single class meeting instead, use deleteSession.php.
$data = readJsonInput();
$id = $data['id'] ?? $_GET['id'] ?? null;
if (!$id) sendJson(['success' => false, 'message' => 'ID required'], 400);

try {
    $conn = getDBConnection();
    $conn->beginTransaction();
    $conn->prepare("DELETE FROM course_enrollments WHERE course_id = :id")->execute([':id' => $id]);
    $conn->prepare("DELETE FROM course_sessions WHERE course_id = :id")->execute([':id' => $id]);
    $conn->prepare("DELETE FROM courses WHERE id = :id")->execute([':id' => $id]);
    $conn->commit();
    sendJson(['success' => true, 'message' => 'Deleted']);
} catch (Throwable $e) {
    if ($conn->inTransaction()) $conn->rollBack();
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}