<?php
if (session_status() === PHP_SESSION_NONE) session_start();
if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
function csrf_token(){ return $_SESSION['csrf']; }
function require_csrf_for_mutation(){
    $m = $_SERVER['REQUEST_METHOD'];
    if (in_array($m, ['POST','PUT','PATCH','DELETE'])){
        $h = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!$h || !hash_equals($_SESSION['csrf'], $h)){
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['error'=>'CSRF']);
            exit;
        }
    }
}