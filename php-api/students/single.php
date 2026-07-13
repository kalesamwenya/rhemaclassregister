<?php

require_once __DIR__ . '/../config/Api.php';

try {

    $conn = getDBConnection();


    // Get student id
    $studentId = sanitizeText($_GET['id'] ?? '');



    if ($studentId === '') {

        sendJson([
            'success' => false,
            'message' => 'Student ID is required'
        ],400);

        exit;
    }





    /*
        Student Profile
    */

    $query = "
        SELECT
            student_id,
            name,
            class,
            payment_status

        FROM students

        WHERE student_id = :id

        LIMIT 1
    ";


    $stmt = $conn->prepare($query);

    $stmt->execute([
        ':id'=>$studentId
    ]);



    $student = $stmt->fetch(PDO::FETCH_ASSOC);





    if(!$student){

        sendJson([
            'success'=>false,
            'message'=>'Student not found'
        ],404);

        exit;
    }








    /*
        Attendance Summary
    */


    $attendanceQuery = "

        SELECT

            COUNT(*) AS total_sessions,

            SUM(
                CASE
                    WHEN status='Present'
                    THEN 1
                    ELSE 0
                END
            ) AS attended,


            SUM(
                CASE
                    WHEN status='Absent'
                    THEN 1
                    ELSE 0
                END
            ) AS absent,


            SUM(
                CASE
                    WHEN period='Morning'
                    AND status='Present'
                    THEN 1
                    ELSE 0
                END
            ) AS morning_present,


            SUM(
                CASE
                    WHEN period='Evening'
                    AND status='Present'
                    THEN 1
                    ELSE 0
                END
            ) AS evening_present


        FROM attendance_logs


        WHERE student_id = :id

    ";



    $attendanceStmt=$conn->prepare($attendanceQuery);


    $attendanceStmt->execute([
        ':id'=>$studentId
    ]);



    $attendance=$attendanceStmt->fetch(PDO::FETCH_ASSOC);









    /*
        Attendance Percentage
    */


    $total = intval($attendance['total_sessions'] ?? 0);

    $present = intval($attendance['attended'] ?? 0);



    $percentage = 0;


    if($total > 0){

        $percentage =
        round(
            ($present/$total)*100,
            2
        );

    }







    sendJson([

        'success'=>true,


        'data'=>[

            'student'=>$student,


            'attendance'=>[

                'totalSessions'=>$total,

                'attended'=>$present,

                'absent'=>intval(
                    $attendance['absent'] ?? 0
                ),


                'percentage'=>$percentage,


                'morning'=>[

                    'attended'=>intval(
                        $attendance['morning_present'] ?? 0
                    )

                ],


                'evening'=>[

                    'attended'=>intval(
                        $attendance['evening_present'] ?? 0
                    )

                ]

            ]

        ]

    ]);





}catch(Throwable $e){


    sendJson([

        'success'=>false,

        'message'=>$e->getMessage()

    ],500);


}
