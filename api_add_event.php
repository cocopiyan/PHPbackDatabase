<?php
header('Content-Type: application/json');
$conn = mysqli_connect("localhost", "root", "", "JapanGo", 3307);

$title = $_POST['title'];
$region = $_POST['region'];
$location = $_POST['location'];
$lat = $_POST['lat'];
$lng = $_POST['lng'];
$desc = $_POST['desc_text'];
$img = $_POST['img'];

$sql = "INSERT INTO events (region, title, location, lat, lng, desc_text, img) VALUES (?, ?, ?, ?, ?, ?, ?)";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "sssssss", $region, $title, $location, $lat, $lng, $desc, $img);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => mysqli_error($conn)]);
}
?>