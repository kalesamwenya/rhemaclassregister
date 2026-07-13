<?php
require_once __DIR__ . '/../config/Api.php';

try {
    $conn = getDBConnection();

    $courses = $conn->query("SELECT * FROM courses ORDER BY id DESC")->fetchAll();

    $sessionRows = $conn->query(
        "SELECT * FROM course_sessions ORDER BY session_date ASC, start_time ASC"
    )->fetchAll();

    $sessionsByCourse = [];
    foreach ($sessionRows as $row) {
        $sessionsByCourse[$row['course_id']][] = [
            'id' => $row['id'],
            'date' => $row['session_date'],
            'start' => $row['start_time'],
            'end' => $row['end_time'],
            'notes' => $row['notes'] ?? '',
        ];
    }

    $enrollments = [];
    $eRows = $conn->query("SELECT course_id, student_id FROM course_enrollments")->fetchAll();
    foreach ($eRows as $row) {
        $enrollments[$row['course_id']][] = $row['student_id'];
    }

    $mapped = array_map(function ($c) use ($sessionsByCourse) {
        return [
            'id' => $c['id'],
            'course' => $c['course'],
            'cohort' => (int) $c['cohort'],
            'cohortName' => $c['cohort_name'],
            'sessions' => $sessionsByCourse[$c['id']] ?? [],
        ];
    }, $courses);

    sendJson(['success' => true, 'data' => ['schedules' => $mapped, 'enrollments' => $enrollments]]);
} catch (Throwable $e) {
    sendJson(['success' => false, 'message' => $e->getMessage()], 500);
}