<?php require 'inc.php';head('Start');?>
<section class="hero"><h1>Setz deine Coins, bluff die Crew.</h1>
<p class="mut">Lügnerwürfel, bekannt von der Flying Dutchman: Fünf Würfel unter dem Becher, ein Gebot und die Frage, wer lügt.</p>
<p><a class="btn" href="<?=me()?'spiel.php':'login.php'?>"><?=me()?'Jetzt spielen':'Konto erstellen und loslegen'?></a></p></section>
<div class="grid">
<div class="card"><h3>Mit Einsatz spielen</h3><p>Du wählst vor jedem Spiel einen Einsatz. Gewinnst du, bekommst du das Doppelte zurück. Dein Guthaben gehört zu deinem Konto.</p></div>
<div class="card"><h3>Regeln nachschlagen</h3><p>Grundregeln, Ablauf, ein Beispiel und Tipps zur Wahrscheinlichkeit findest du unter <a href="regeln.php">Regeln</a>.</p></div>
<div class="card"><h3>Rangliste</h3><p>Wer hat die meisten Siege? Die besten zehn Spieler stehen in der <a href="rangliste.php">Rangliste</a>.</p></div>
</div><?php foot();
