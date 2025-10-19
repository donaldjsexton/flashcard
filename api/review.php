<?php
header('Content-Type: application/json');
require __DIR__.'/csrf.php';
require __DIR__.'/store.php';
require_csrf_for_mutation();

$storage = __DIR__.'/../data/cards.json';
@mkdir(dirname($storage), 0755, true);

function today_plus($days){ return gmdate('Y-m-d', time()+(days*86400)); }

function next_due_for($currentBox, $grade){
    $box = $currentBox;
    if ($grade==='again') $box = max(1, $box-1);
    if ($grade==='good') $box = min(5, $box+0);
    if ($grade==='easy') $box = min(5, $box+1);
    $intervals = [1=>0, 2=>1, 3=>3, 4=>7, 5=>21];
    return [$box, today_plus($intervals[$box])];
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST'){http_respsonse_code(405); echo json_encode(['error'=>'method not allowed']); exit; }

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$id = $body['id'] ?? ''; $grade = $body['grade'] ?? '';
if ($id==='' || !in_array($grade,['again','good','easy'])){ http_response_code(422); echo json_encode(['error'=>'id and valid grade required']); exit; }

$items = store_read($storage);
foreach ($items as &$c){
    if ($c['id'] !== $id) continue;
    [$newBox, $newDue] = next_due_for((int)($c['box'] ?? 1), $grade);
    $c['box'] = $newBox;
    $c['dueISO'] = $newDue;
    $c['version'] = (int)($c['version'] ?? 1) + 1;
    $c['updatedAt'] = gmdate('c');
    store_write($storage, $items);
    echo json_encode($c); exit;
}
http_response_code(404); echo json_encode(['error'=>'not found']);

