<?php
require_once __DIR__ . '/../config/Api.php';

// Adds a single session to an existing course. Lets the app add one class
// meeting without resending the whole schedule.
$data = readJsonInput();
$courseId = $data['courseId'] ?? null;
$date = $data['date'] ?? null;
$start = $data['start'] ?? null;
$end = $data['end'] ?? null;
$notes = $data['notes'] ?? '';

if (!$courseId || !$date || !$start || !$end) {
    sendJson(['success' => false, 'message' => 'courseId, date, start and end are required'], 400);
}

try {
    $conn = getDBConnection();

    $check = $conn->prepare("SELECT id FROM courses WHERE id = :id");
    $check->execute([':id' => $courseId]);
    if (!$check->fetch()) {
        sendJson(['success' => false, 'message' => 'Course not found'], 404);
    }

    $id = $data['id'] ?? ('s_' . bin2hex(random_bytes(6)));

    $stmt = $conn->prepare(
        "INSERT INTO course_sessions (id, course_id, session_date, start_time, end_time, notes)
         VALUES (:id, :cid, :d, :st, :et, :n)"
    );
    $stmt->execute([
        ':id' => $id,
        ':cid' => $courseId,
        ':d' => $date,
        ':st' => $start,
        ':et' => $end,
        ':n' => $notes,
    ]);

    sendJson(['success' => true, 'message' => 'Session added', 'data' => ['id' => $id]]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}