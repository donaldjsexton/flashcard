<?php
header('Content-Type: application/json');
require __DIR__.'/csrf.php';
require __DIR__.'/store.php';
require_csrf_for_mutation();

$storage = __DIR__.'/../data/cards.json';
@mkdir(dirname($storage),0775,true);

function now_iso(){ return gmdate('Y-m-d'); }
function sanitize($s){ $s=trim((string)$s); return mb_substr(preg_replace('/\s+/',' ', $s),0,5000); }
function etag_for($payload){ return '"'.substr(sha1(json_encode($payload)),0,16).'"';}

function migrate($arr){
    foreach ($arr as &$c){
        $c['id'] = $c['id'] ?? bin2hex(random_bytes(8));
        $c['front'] = sanitize($c['front'] ?? '');
        $c['back'] = sanitize($c['back'] ?? '');
        $c['tags'] = array_values(array_unique(array_map('strval', $c['tags'] ?? [])));
        $c['box'] = max(1,min(5,(int)($c['box'] ?? 1)));
        $c['dueISO'] = $c['dueISO'] ?? now_iso();
        $c['createdAt'] = $c['createdAt'] ?? gmdate('c');
        $c['updatedAt'] = $c['updatedAt'] ?? gmdate('c');
        $c['version'] = (int)($c['version'] ?? 1);
    }
return $arr;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET'){
    $q = trim($_GET['q'] ?? '');
    $tag = $_GET['tag'] ?? '';
    $dueOnly = isset($_GET['due']) && $_GET['due'] == '1';
    $page = max(1,(int)($_GET['page'] ?? 1));
    $size = max(1,min(50,(int)($_GET['size'] ?? 10)));

    $items = migrate(store_read($storage));
    $today = now_iso();

    $filtered = array_values(array_filter($items, function($c) use($q,$tag,$dueOnly,$today){
        if ($q){
            $hit = (stripos($c['front'],$q)!==false) || (stripos($c['back'],$q)!==false);
            if (!$hit) return false;
        }
        if ($tag && !in_array($tag,$c['tags'])) return false;
        if ($dueOnly && ($c['dueISO'] > $today)) return false;
        return true;
    }));

    $total = count($filtered);
    $start = ($page-1)*$size;
    $pageItems = array_slice($filtered,$start,$size);

    $resp = ['total'=>$total,'page'=>$page,'size'=>$size,'items'=>$pageItems];
    $etag = etag_for($resp);
    header('ETag: '.$etag);
    if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && $_SERVER['HTTP_IF_NONE_MATCH']===$etag){http_response_code(304); exit; }
    echo json_encode($resp); exit;
}

if ($method === 'POST'){
    $b = json_decode(file_get_contents('php://input'),true) ?? [];
    $front = sanitize($b['front'] ?? '');
    $back = sanitize($b['back'] ?? '');
    if ($front==='' || $back===''){ http_response_code(422); echo json_encode(['error'=>'front/back required']); exit; }

    $card = [
        'id'=>bin2hex(random_bytes(8)),
        'front'=>$front,
        'back'=>$back,
        'tags'=>array_values(array_unique(array_map('strval',$b['tags'] ?? []))),
        'box'=>1,
        'dueISO'=>now_iso(),
        'createdAt'=>gmdate('c'),
        'updatedAt'=>gmdate('c'),
        'version'=>1
        ];
    $items=migrate(store_read($storage));
        $items[]=$card;
        store_write($storage,$items);
        echo json_encode($card); exit;
}

if ($method === 'PATCH' || $method === 'PUT'){
    $id = $_GET['id'] ?? '';
    if ($id===''){http_response_code(400); echo json_encode(['error'=>'id required']); exit; }
    $b = json_decode(file_get_contents('php://input'),true) ?? [];
    $ifMatch = $_SERVER['HTTP_IF_MATCH'] ?? null;

    $items = migrate(store_read($storage));
    foreach ($items as &$c){
        if ($c['id'] !== $id) continue;
        
        if ($ifMatch !== null && $ifMatch !== (string)$c['version']){
            http_response_code(412); echo json_encode(['error'=>'precondition failed','version'=>$c['version']]); exit;
        }

        if (array_key_exists('front', $b)) $c['front']=sanitize($b['front']);
        if (array_key_exists('back', $b)) $c['back']=sanitize($b['back']);
        if (array_key_exists('tags', $b)) $c['tags']=array_values(array_unique(array_map('strval',$b['tags'])));
        if (array_key_exists('box',$b)) $c['box']=max(1,min(5,(int)$b['box']));
        if (array_key_exists('dueISO',$b))$c['dueISO']=$b['dueISO'];
        $c['version']++; $c['updatedAt']=gmdate('c');

        store_write($storage,$items);
        echo json_encode($c); exit;
    }
    http_response_code(404); echo json_encode(['error'=>'not found']); exit;
}

if ($method === 'DELETE'){
    $id = $_GET['id'] ?? '';
    if ($id===''){ http_response_code(400); echo json_encode(['error'=>'id required']); exit; }
    $items = migrate(store_read($storage));
    $items = array_values(array_filter($items, fn($c)=>$c['id']!==$id));
    store_write($storage,$items);
    echo json_encode(['ok'=>true]); exit;
}

http_response_code(405); echo json_encode(['error'=>'method not allowed']);