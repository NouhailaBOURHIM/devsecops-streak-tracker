## GitHub Pages troubleshooting

### Blank page or 404 after a successful deployment

If GitHub Actions succeeds but the deployed application shows a blank page or a 404 error:

1. Go to **Repository Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Do not select **Deploy from a branch** when using a custom deployment workflow.
4. Verify that the Vite base path matches the repository name:

```js
export default defineConfig({
  base: "/devsecops-streak-tracker/",
});