# nockbox wallet multi-sig app

Install deps:

```bash
bun install
```

Start Envoy:

```bash
envoy -c envoy.yaml
```

Then start the dev server (pointing to whichever envoy url):

```bash
ENVOY_URL=http://localhost:3001 bun run dev
```

## Note:

I did not get the transaction finalization and submission to work, but can discuss the codebase and (equally important, considering the limited time I had to pursue this) the dev workflow I used to get this far while buying time to better understand the underlying concepts and details.
