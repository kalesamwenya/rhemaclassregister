<?php

require_once __DIR__ . '/../config/Api.php';

header("Content-Type: application/json");

try {
    $db = getDBConnection();
    $courseId = $_GET['course_id'] ?? null;

    if (!$courseId) {
        sendJson([
            "success" => false,
            "message" => "course_id is required",
        ], 400);
    }

    $stmt = $db->prepare(
        "SELECT id, course, cohort, cohort_name FROM courses WHERE id = ? LIMIT 1"
    );
    $stmt->execute([$courseId]);
    $course = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$course) {
        sendJson([
            "success" => false,
            "message" => "Course not found",
        ], 404);
    }

    $stmt = $db->prepare(
        "SELECT id, session_date, start_time, end_time FROM course_sessions WHERE course_id = ? ORDER BY session_date, start_time"
    );
    $stmt->execute([$courseId]);
    $sessions = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $stmt = $db->prepare(
        "SELECT s.student_id, s.name, s.class FROM students s
         INNER JOIN course_enrollments ce ON ce.student_id = s.student_id
         WHERE ce.course_id = ? AND ce.status = 'Active'
         ORDER BY s.name"
    );
    $stmt->execute([$courseId]);
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (count($students) === 0) {
        $fallbackValues = array_filter([
            $course['cohort_name'] ?? null,
            $course['cohort'] ?? null,
        ], fn($value) => $value !== null && $value !== "");

        if (count($fallbackValues) > 0) {
            $placeholders = implode(',', array_fill(0, count($fallbackValues), '?'));
            $stmt = $db->prepare(
                "SELECT student_id, name, class FROM students WHERE class IN ($placeholders) OR cohort IN ($placeholders) ORDER BY name"
            );
            $stmt->execute(array_merge($fallbackValues, $fallbackValues));
            $students = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
    }

    $sessionIds = array_column($sessions, 'id');
    $attendance = [];

    if (count($sessionIds) > 0) {
        $placeholders = implode(',', array_fill(0, count($sessionIds), '?'));
        $stmt = $db->prepare(
            "SELECT student_id, schedule_id, time FROM rhema_attendance_records WHERE schedule_id IN ($placeholders)"
        );
        $stmt->execute($sessionIds);

        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $key = $row['student_id'] . '_' . $row['schedule_id'];
            $attendance[$key] = $row;
        }
    }

    $studentReports = [];

    foreach ($students as $student) {
        $attended = 0;
        $missed = 0;
        $studentSessions = [];

        foreach ($sessions as $session) {
            $key = $student['student_id'] . '_' . $session['id'];
            $isPresent = isset($attendance[$key]);

            if ($isPresent) {
                $attended++;
            } else {
                $missed++;
            }

            $studentSessions[] = [
                "session_id" => $session['id'],
                "date" => $session['session_date'],
                "start" => $session['start_time'],
                "end" => $session['end_time'],
                "status" => $isPresent ? "Present" : "Absent",
                "time" => $isPresent ? $attendance[$key]['time'] : "",
            ];
        }

        $scheduled = count($sessions);
        $percentage = $scheduled > 0 ? round(($attended / $scheduled) * 100) : 0;

        $studentReports[] = [
            "student_id" => $student['student_id'],
            "name" => $student['name'],
            "cohort" => $student['class'],
            "scheduled" => $scheduled,
            "attended" => $attended,
            "missed" => $missed,
            "percentage" => $percentage,
            "sessions" => $studentSessions,
        ];
    }

    sendJson([
        "success" => true,
        "course" => [
            "id" => $course['id'],
            "name" => $course['course'],
            "cohort" => $course['cohort_name'] ?: $course['cohort'],
        ],
        "attendance" => [
            "sessions_scheduled" => count($sessions),
            "students" => $studentReports,
        ],
    ]);
} catch (Throwable $e) {
    sendJson([
        "success" => false,
        "message" => $e->getMessage(),
    ], 500);
}
