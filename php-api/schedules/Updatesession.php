<?php
require_once __DIR__ . '/../config/Api.php';

// Edits one session -- used when a school schedule change moves a single
// class meeting to a new date/time, without touching the rest of the course.
$data = readJsonInput();
$id = $data['id'] ?? null;
if (!$id) sendJson(['success' => false, 'message' => 'Session ID required'], 400);

$fields = [];
$params = [':id' => $id];

if (isset($data['date'])) {
    $fields[] = 'session_date = :d';
    $params[':d'] = $data['date'];
}
if (isset($data['start'])) {
    $fields[] = 'start_time = :st';
    $params[':st'] = $data['start'];
}
if (isset($data['end'])) {
    $fields[] = 'end_time = :et';
    $params[':et'] = $data['end'];
}
if (isset($data['notes'])) {
    $fields[] = 'notes = :n';
    $params[':n'] = $data['notes'];
}

if (empty($fields)) {
    sendJson(['success' => false, 'message' => 'No fields to update'], 400);
}

try {
    $conn = getDBConnection();
    $sql = "UPDATE course_sessions SET " . implode(', ', $fields) . " WHERE id = :id";
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    if ($stmt->rowCount() === 0) {
        sendJson(['success' => false, 'message' => 'Session not found'], 404);
    }

    sendJson(['success' => true, 'message' => 'Session updated']);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}