<?php
require __DIR__ . '/../api/csrf.php';

// Pick the bundle: prefer hashed "app.<hash>.js" (prod), else "app.js" (dev), else "bundle.js" fallback.
$assetsDir = __DIR__ . '/assets';
$bundle = 'app.js';
$matches = glob($assetsDir . '/app.*.js');
if ($matches) {
    usort($matches, fn($a,$b) => filemtime($b) <=> filemtime($a));
    $bundle = basename($matches[0]);
} elseif (file_exists($assetsDir . '/bundle.js')) {
    $bundle = 'bundle.js';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Flashcards SRS (React + PHP)</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body {
      font-family: system-ui, sans-serif;
      max-width: 1000px;
      margin: 2rem auto;
      padding: 0 12px;
    }
    nav a { text-decoration: none; }
  </style>
</head>
<body>
  <nav style="display:flex; gap:12px">
    <a href="#/study">Study</a>
    <a href="#/cards">Cards</a>
  </nav>

  <div id="root" style="margin-top:1rem"></div>

  <script>
    window.__CSRF__ = "<?php echo htmlspecialchars(csrf_token(), ENT_QUOTES); ?>";
  </script>
  <script src="/assets/<?php echo $bundle; ?>"></script>
</body>
</html>
