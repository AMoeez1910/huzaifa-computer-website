<?php
$app = dirname(__DIR__, 2) . '/staging-app';
exec("bash $app/update-staging.sh >> $app/update.log 2>&1 &", $output, $status);
http_response_code($status === 0 ? 202 : 500);
