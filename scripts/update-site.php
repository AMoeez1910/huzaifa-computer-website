<?php
$site = explode('.', $_SERVER['HTTP_HOST'])[0] === 'staging' ? 'staging' : 'live';
$app = '/home/' . get_current_user() . "/$site-app";
exec("bash $app/update-site.sh >> $app/update.log 2>&1 &", $output, $status);
http_response_code($status === 0 ? 202 : 500);
