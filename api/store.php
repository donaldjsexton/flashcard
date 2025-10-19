<?php
function store_read($path){
    if(!file_exists($path)) return [];
    $fp = fopen($path,'r'); if(!$fp) return [];
    flock($fp, LOCK_SH);
    $json = stream_get_contents($fp);
    flock($fp, LOCK_UN); fclose($fp);
    $arr = json_decode($json,true);
    return is_array($arr)?$arr:[];    
}
function store_write($path,$data){
    @mkdir(dirname($path), 0775,true);
    $tmp = $path.'.tmp';
    $fp = fopen($tmp,'w'); if(!$fp) return false;
    flock($fp, LOCK_EX);
    fwrite($fp, json_encode($data, JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES));
    fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    rename($tmp,$path);
    return true;
}