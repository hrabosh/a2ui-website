# Dashboard recipes

## Explore the studio

Choose a dataset. Switch between **Chat** and **Dashboard** on small screens. Press Enter to send a request or Shift+Enter for another line. Select a reply to reopen that dashboard. The conversation keeps the last ten successful turns in memory. **New chat** clears the conversation and restores the default layout.

Use **Chart**, **Board** or **Table** to change the preview without another request. Try grouping by city or status and switching between count and value. Changing the layout may reset table filters.

## Compare inspection costs

Choose **Inspections** in the [playground](./#playground). Enter *Compare inspection costs by city. Show the largest bills first.* Select **Generate**. Click the Brno bar to narrow 360 inspections to 88. Select a row to inspect the details. Open **A2UI JSON** to see the layout before browser filters.

## Refine a layout

Try *Group the results into a board by status* and press **Update view**. Each request sends the current dataset name, your new prompt and the previous layout options. Filters applied by hand and prior prompt text stay out of subsequent requests. Suggestions fill the input. Only submitting spends a request.

## Revisit a view

**History** holds the last ten generated layouts in this tab until reload. **Save layout** stores up to eight on this device. These include the dataset and layout options, without prompt text, rows or manual filter changes. Remove them under **Saved**. Opening saved views, switching datasets, inspecting JSON and using the controls remain available after the 15 daily AI requests per IP.

## Build a maintenance dashboard

Follow [the Doctrine guide](doctrine.html#schema-driven-dashboards) and register an assets resource with a sortable name and groupable site. Limit the underlying query to the current tenant. In a controller with DataCatalog and Dashboard injected, use the authorized schema to build the view.

```php
$blocks = $catalog->dashboard('assets', 'en');
$screen = $dashboard->render($blocks);
```

Expose the schema and query through your application. Check the [SchemaGrid contract](components.html#SchemaGrid). Sign in as a second tenant and verify that rows, counts and chart totals change together. Remove a field grant and confirm that a saved view referencing the field is rejected.

## Add a model

Start with the [component catalog and Symfony AI](interactive.html). Give the model only authorized widget options. Validate every generated block on the server and keep credentials there. Apply the [generation limits](private-views.html) before making a paid request. Use the store example as a deterministic test case.
