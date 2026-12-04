<!DOCTYPE html>
<html lang="ms">
<head>
  <link href="css/bootstrap.min.css" rel="stylesheet">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Masa dari pelayan</title>
</head>
<body>
  <h1>Masa dari pelayan</h1>
  <?php date_default_timezone_set('Asia/Kuala_Lumpur'); ?>
  <p>Tarikh dan masa di pelayan: <b><?php echo date('d/m/Y, h:i:s A'); ?></b></p>
  <p>Versi PHP: <?php echo phpversion(); ?></p>
  <p>Tekan F5: masa berubah kerana PHP membina halaman ini semula.</p>
</body>
</html>