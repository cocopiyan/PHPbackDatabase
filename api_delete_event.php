<?php
header('Content-Type: application/json');
$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);
$id = $_GET['id'];

$sql = "DELETE FROM events WHERE id = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $id);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false]);
}
?>