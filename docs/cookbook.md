# Dashboard recipes

## Find high-value orders in Brno

Open the [playground](./#playground) and choose **Brno orders**. The grid sorts matching orders by amount. Click a column header to change the order, then open a record. Use **A2UI JSON** to inspect the initial layout. Client-side filter changes belong to the view state.

## Compare shipping queues

Select **Status board**. Type _Prague orders by status board_ and press **Build view**. Try **Orders by city** to compare locations and click a bar to narrow the grid. The browser matches keywords for cities, measures, groups, sorting and layouts. It cannot answer arbitrary questions.

## Build a maintenance dashboard

Follow [the Doctrine guide](doctrine.html#schema-driven-dashboards) and register an assets resource with a sortable name and groupable site. Limit the underlying query to the current tenant. In a controller with DataCatalog and Dashboard injected, use the authorized schema to build the view.

```php
$blocks = $catalog->dashboard('assets', 'en');
$screen = $dashboard->render($blocks);
```

Expose the schema and query through your application. Check the [SchemaGrid contract](components.html#SchemaGrid). Sign in as a second tenant and verify that rows, counts and chart totals change together. Remove a field grant and confirm that a saved view referencing the field is rejected.

## Add a model

Start with the [component catalog and Symfony AI](interactive.html). Give the model only authorized widget options. Validate every generated block on the server and keep credentials there. Apply the [generation limits](private-views.html) before making a paid request. Use the store example as a deterministic test case.
