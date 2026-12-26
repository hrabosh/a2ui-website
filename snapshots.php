<?php

declare(strict_types=1);

use Hrabosh\A2uiUx\Block;
use Hrabosh\A2uiUx\Widget;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;

$ux = __DIR__.'/../a2ui-ux';
require $ux.'/vendor/autoload.php';

$loader = new FilesystemLoader();
$loader->addPath($ux.'/templates', 'HraboshA2uiUx');
$twig = new Environment($loader, ['strict_variables' => true]);
$examples = [
    'Heading' => ['Fulfilment', ['Week' => '42']],
    'Metrics' => ['Summary', ['Orders' => '240', 'Returns' => '8']],
    'LineChart' => ['Orders per week', ['W1' => '120', 'W2' => '190', 'W3' => '152', 'W4' => '240']],
    'Donut' => ['Shipping split', ['Courier' => '150', 'Pickup' => '90']],
    'Table' => ['Stock', ['Helmets' => '18', 'Shoes' => '52']],
    'Checklist' => ['Before dispatch', ['Verify address' => 'Support', 'Print label' => 'Warehouse']],
    'Timeline' => ['Shipment', ['09:00' => 'Packed', '11:20' => 'Collected']],
    'Note' => ['Pickup', ['Reminder' => 'Bring your order number.']],
    'Form' => ['Contact', ['Name' => 'Alex', 'City' => 'Prague']],
    'Accordion' => ['Delivery', ['How long does it take?' => 'Two business days.']],
    'Progress' => ['Weekly targets', ['Packed' => '85', 'Shipped' => '62']],
];

foreach (Block::KINDS as $kind) {
    [$title, $rows] = $examples[$kind];
    $items = [];
    $options = ['title' => $title];
    foreach ($rows as $label => $value) {
        $items[] = compact('label', 'value');
        $options['label'.count($items)] = $label;
        $options['value'.count($items)] = $value;
    }
    $context = (new Widget($kind))->getContext($options);
    $html = $twig->render('@HraboshA2uiUx/widget.html.twig', $context);
    $result[$kind] = [compact('kind', 'title', 'items'), str_replace('Zobrazit souhrn', 'Show summary', $html)];
}
file_put_contents(__DIR__.'/lib/snapshots.json', json_encode($result, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT));
