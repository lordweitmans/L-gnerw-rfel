<?php require 'inc.php';need();$k=me();$m='';
if($_SERVER['REQUEST_METHOD']==='POST'){$x=(int)($_POST['x']??0);
 if(in_array($x,[100,500,1000],true)){
  $ok=users(function(&$u)use($k,$x){if($u[$k]['coins']+$x>100000)return false;$u[$k]['coins']+=$x;return true;});
  $m=$ok?"$x Coins gutgeschrieben.":'Mehr als 100000 Coins sind nicht möglich.';}}
$u=user();head('Konto');?>
<div class="card"><h1>Konto von <?=e($u['name'])?></h1>
<?php if($m)echo '<p><b>'.e($m).'</b></p>';?>
<p>Guthaben: <b><?=(int)$u['coins']?> Coins</b>. Siege: <?=(int)$u['wins']?>, Niederlagen: <?=(int)$u['losses']?>.</p>
<h3>Coins aufladen</h3><p class="mut">Spielgeld, kostenlos und ohne echten Wert.</p>
<form method="post"><button name="x" value="100">100 Coins</button> <button name="x" value="500">500 Coins</button> <button name="x" value="1000">1000 Coins</button></form></div><?php foot();
