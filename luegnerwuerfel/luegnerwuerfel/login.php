<?php require 'inc.php';$err='';
if($_SERVER['REQUEST_METHOD']==='POST'){
 $n=trim($_POST['name']??'');$p=$_POST['pw']??'';$k=strtolower($n);
 if(($_POST['a']??'')==='register'){
  if(!preg_match('/^[A-Za-z0-9_]{3,20}$/',$n))$err='Der Name braucht 3 bis 20 Zeichen (Buchstaben, Zahlen, _).';
  elseif(strlen($p)<6)$err='Das Passwort braucht mindestens 6 Zeichen.';
  elseif($p!==($_POST['pw2']??''))$err='Die Passwörter sind nicht gleich.';
  else{
   $ok=users(function(&$u)use($k,$n,$p){if(isset($u[$k]))return false;$u[$k]=['name'=>$n,'hash'=>password_hash($p,PASSWORD_DEFAULT),'coins'=>1000,'wins'=>0,'losses'=>0];return true;});
   if($ok){session_regenerate_id(true);$_SESSION['u']=$k;header('Location: spiel.php');exit;}
   $err='Dieser Name ist schon vergeben.';}
 }else{
  $r=users()[$k]??null;
  if($r&&password_verify($p,$r['hash'])){session_regenerate_id(true);$_SESSION['u']=$k;header('Location: spiel.php');exit;}
  $err='Name oder Passwort stimmt nicht.';}
}
head('Anmelden');?>
<?php if($err)echo '<p class="err">'.e($err).'</p>';?>
<div class="grid">
<form class="card" method="post"><h2>Anmelden</h2><input type="hidden" name="a" value="login">
<label>Name<input name="name" required autocomplete="username"></label>
<label>Passwort<input name="pw" type="password" required autocomplete="current-password"></label>
<button>Anmelden</button></form>
<form class="card" method="post"><h2>Neu registrieren</h2><input type="hidden" name="a" value="register">
<label>Name<input name="name" required autocomplete="username"></label>
<label>Passwort<input name="pw" type="password" required autocomplete="new-password"></label>
<label>Passwort wiederholen<input name="pw2" type="password" required autocomplete="new-password"></label>
<button>Konto erstellen</button><p class="mut">Zum Start bekommst du 1000 Coins.</p></form>
</div><?php foot();
