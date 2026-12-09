<?php require 'inc.php';need();head('Spielen');?>
<div id="start" class="card"><h1>Neues Spiel</h1>
<p>Guthaben: <b id="c"><?=(int)user()['coins']?></b> Coins. Wenn du gewinnst, bekommst du das Doppelte deines Einsatzes.</p>
<label>Einsatz (mindestens 10)<input id="stake" type="number" min="10" value="50"></label>
<button id="go">Spiel starten</button> <a href="konto.php">Coins aufladen</a></div>
<p id="msg" class="err"></p>
<div id="game" hidden>
<div id="end" class="card end" hidden></div>
<div class="card"><h3>Gegner</h3><div id="opp"></div><h3>Deine Würfel</h3><div id="me"></div>
<p>Einsatz im Spiel: <b id="pot"></b> Coins</p><p id="bid" class="bid"></p>
<div id="ctl"><p>Augenzahl wählen:</p><div><?php for($i=1;$i<=6;$i++)echo '<button class="f" data-f="'.$i.'">'.['','&#9856;','&#9857;','&#9858;','&#9859;','&#9860;','&#9861;'][$i].'</button> ';?></div>
<label>Anzahl Würfel<input id="qty" type="number" min="1" value="1"></label>
<button id="bidb">Bieten</button> <button id="call" class="red">Lügner!</button></div></div>
<div class="grid"><div class="card" id="reveal"><h3>Aufgedeckt</h3><p class="mut">Hier siehst du die Würfel, sobald jemand „Lügner!“ ruft.</p></div>
<div class="card"><h3>Verlauf</h3><ul id="log"></ul></div></div></div>
<script src="game.js"></script><?php foot();
