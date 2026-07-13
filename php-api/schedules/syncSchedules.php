<?php
require_once __DIR__ . '/../config/Api.php';

// Bulk sync: replaces the ENTIRE course list (each with its nested sessions)
// and enrollments. Used for whole-list saves (e.g. creating a new course,
// editing course name/cohort, reordering). Individual session edits/deletes
// should use addSession.php / updateSession.php / deleteSession.php instead
// so a single change doesn't require resending everything.
$body = readJsonInput();
$courses = $body['schedules'] ?? [];
$enrollments = $body['enrollments'] ?? [];

try {
    $conn = getDBConnection();
    $conn->beginTransaction();

    $conn->exec("DELETE FROM course_enrollments");
    $conn->exec("DELETE FROM course_sessions");
    $conn->exec("DELETE FROM courses");

    $cStmt = $conn->prepare(
        "INSERT INTO courses (id, course, cohort, cohort_name) VALUES (:id, :c, :ch, :cn)"
    );
    $sStmt = $conn->prepare(
        "INSERT INTO course_sessions (id, course_id, session_date, start_time, end_time, notes)
         VALUES (:id, :cid, :d, :st, :et, :n)"
    );

    foreach ($courses as $c) {
        $cStmt->execute([
            ':id' => $c['id'],
            ':c' => $c['course'],
            ':ch' => $c['cohort'],
            ':cn' => $c['cohortName'] ?? '',
        ]);

        foreach (($c['sessions'] ?? []) as $s) {
            $sStmt->execute([
                ':id' => $s['id'],
                ':cid' => $c['id'],
                ':d' => $s['date'],
                ':st' => $s['start'],
                ':et' => $s['end'],
                ':n' => $s['notes'] ?? '',
            ]);
        }
    }

    $eStmt = $conn->prepare(
        "INSERT INTO course_enrollments (course_id, student_id)
         SELECT :cid, :sid_p WHERE EXISTS (SELECT 1 FROM students WHERE student_id = :sid_p)"
    );
    foreach ($enrollments as $courseId => $studentIds) {
        foreach ($studentIds as $studentId) {
            $eStmt->execute([':cid' => $courseId, ':sid_p' => $studentId]);
        }
    }

    $conn->commit();
    sendJson(['success' => true, 'message' => 'Synced']);
} catch (Throwable $e) {
    if ($conn->inTransaction()) $conn->rollBack();
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}