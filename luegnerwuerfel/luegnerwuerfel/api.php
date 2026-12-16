<?php require 'inc.php';header('Content-Type: application/json');
function j($x){echo json_encode($x);exit;}
if(!user())j(['err'=>'Bitte melde dich an.']);
$k=me();$in=json_decode(file_get_contents('php://input'),true)?:[];$a=$in['a']??'';
function roll($n){$r=[];for($i=0;$i<$n;$i++)$r[]=random_int(1,6);return $r;}
function cnt($d,$f){return count(array_filter($d,fn($x)=>$x==$f));}
function state($g){return ['you'=>$g['p'],'bot'=>count($g['b']),'bid'=>$g['bid'],'stake'=>$g['stake'],'over'=>$g['over'],'win'=>$g['win']??null,'reveal'=>$g['reveal']??null,'coins'=>user()['coins'],'log'=>array_slice($g['log'],-5)];}
// Computergegner: schätzt mit seinen Würfeln plus Durchschnitt der deinen (1/6 je Augenzahl)
function bot(&$g){
 $np=count($g['p']);$tot=$np+count($g['b']);$b=$g['bid'];
 $est=fn($f)=>cnt($g['b'],$f)+$np/6;
 if($b&&($b[0]>$tot||$est($b[1])<$b[0]-0.7+mt_rand(-3,3)/10)){return 'call';}
 $best=null;$bs=-99;
 for($f=1;$f<=6;$f++){
  $q=$b?($f>$b[1]?$b[0]:$b[0]+1):max(1,(int)floor($est($f)));
  if($q>$tot)continue;
  $s=$est($f)-$q+mt_rand(0,4)/10;
  if($s>$bs){$bs=$s;$best=[$q,$f];}}
 if(!$best||($b&&$bs<-1.2))return 'call';
 $g['bid']=[$best[0],$best[1],'b'];$g['log'][]='Gegner bietet '.$best[0].'x '.$best[1].'.';return 'bid';}
function resolve(&$g,$caller,$k){
 [$q,$f,$by]=$g['bid'];$c=cnt($g['p'],$f)+cnt($g['b'],$f);
 $loser=$c>=$q?$caller:$by;
 $g['reveal']=['p'=>$g['p'],'b'=>$g['b'],'n'=>$c,'bid'=>[$q,$f]];
 $g['log'][]=($caller=='p'?'Du rufst':'Gegner ruft').' "Lügner!". Es liegen '.$c.'x '.$f.'. '.($loser=='p'?'Du verlierst':'Der Gegner verliert').' einen Würfel.';
 array_pop($g[$loser]);
 if(!$g[$loser]){$g['over']=true;$win=$loser=='b';$g['win']=$win;$st=$g['stake'];
  users(function(&$u)use($k,$win,$st){if($win){$u[$k]['coins']+=$st*2;$u[$k]['wins']++;}else $u[$k]['losses']++;});return;}
 $g['p']=roll(count($g['p']));$g['b']=roll(count($g['b']));$g['bid']=null;
 if($loser=='b')bot($g);}
$g=&$_SESSION['g'];
if($a==='state')j($g?state($g):['none'=>true]);
if($a==='start'){
 if($g&&!$g['over'])j(state($g));
 $s=(int)($in['stake']??0);
 $ok=users(function(&$u)use($k,$s){if($s<10||$s>$u[$k]['coins'])return false;$u[$k]['coins']-=$s;return true;});
 if(!$ok)j(['err'=>'Ungültiger Einsatz: mindestens 10 Coins, höchstens dein Guthaben.']);
 $g=['stake'=>$s,'p'=>roll(5),'b'=>roll(5),'bid'=>null,'over'=>false,'log'=>['Spiel gestartet, du beginnst.']];
 j(state($g));}
if(!$g||$g['over'])j(['err'=>'Es läuft kein Spiel.']);
$g['reveal']=null;
if($a==='bid'){
 $q=(int)($in['q']??0);$f=(int)($in['f']??0);$t=count($g['p'])+count($g['b']);$b=$g['bid'];
 if($q<1||$q>$t||$f<1||$f>6||($b&&!($q>$b[0]||($q==$b[0]&&$f>$b[1]))))j(array_merge(state($g),['err'=>'Ungültiges Gebot: Du musst überbieten (mehr Würfel oder gleich viele mit höherer Augenzahl).']));
 $g['bid']=[$q,$f,'p'];$g['log'][]="Du bietest {$q}x {$f}.";
 if(bot($g)=='call')resolve($g,'b',$k);
}elseif($a==='call'){
 if(!$g['bid']||$g['bid'][2]!=='b')j(array_merge(state($g),['err'=>'Es gibt kein Gebot des Gegners.']));
 resolve($g,'p',$k);
}
j(state($g));
