<?php require 'inc.php';$u=users();uasort($u,fn($a,$b)=>$b['wins']<=>$a['wins']?:$b['coins']<=>$a['coins']);head('Rangliste');?>
<div class="card"><h1>Rangliste</h1><table><tr><th>Platz</th><th>Spieler</th><th>Siege</th><th>Niederlagen</th><th>Coins</th></tr>
<?php $i=0;foreach(array_slice($u,0,10) as $r){$i++;echo "<tr><td>$i</td><td>".e($r['name'])."</td><td>{$r['wins']}</td><td>{$r['losses']}</td><td>{$r['coins']}</td></tr>";}
if(!$u)echo '<tr><td colspan="5" class="mut">Noch kein Spieler. Registriere dich als Erster.</td></tr>';?></table></div><?php foot();
