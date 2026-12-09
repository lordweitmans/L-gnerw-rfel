<?php
session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax']);
session_start();
const DATA=__DIR__.'/data';
if(!is_dir(DATA))@mkdir(DATA,0755,true);
if(!is_file(DATA.'/.htaccess'))@file_put_contents(DATA.'/.htaccess',"<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
function e($s){return htmlspecialchars((string)$s,ENT_QUOTES,'UTF-8');}
// Liest alle Konten; mit Funktion: ändert sie atomar (gesperrt) und speichert.
function users(callable $fn=null){
 $h=fopen(DATA.'/users.json','c+');flock($h,LOCK_EX);
 $u=json_decode(stream_get_contents($h),true)?:[];
 $r=$fn?$fn($u):$u;
 if($fn){rewind($h);ftruncate($h,0);fwrite($h,json_encode($u));}
 flock($h,LOCK_UN);fclose($h);return $r;}
function me(){return $_SESSION['u']??null;}
function user(){return me()?(users()[me()]??null):null;}
function need(){if(!user()){header('Location: login.php');exit;}}
function head($t){
 $u=user();$p=basename($_SERVER['SCRIPT_NAME']);
 echo '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'.e($t).' - Lügnerwürfel</title><link rel="stylesheet" href="style.css"></head><body><header><a class="logo" href="index.php">Lügnerwürfel</a><nav>';
 foreach(['index.php'=>'Start','spiel.php'=>'Spielen','regeln.php'=>'Regeln','rangliste.php'=>'Rangliste'] as $f=>$l)echo '<a href="'.$f.'"'.($p==$f?' class="on"':'').'>'.$l.'</a>';
 echo $u?'<a href="konto.php" class="coin">'.e($u['name']).': <b>'.(int)$u['coins'].'</b> Coins</a><a href="logout.php">Logout</a>':'<a href="login.php" class="coin">Anmelden</a>';
 echo '</nav></header><main>';}
function foot(){echo '</main><footer>Schulprojekt. Alle Coins sind Spielgeld ohne Wert, es geht um kein echtes Geld.</footer></body></html>';}
