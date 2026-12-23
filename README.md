# B-Hackers Store for KaiOS

This repository builds the **bHacker KaiOS client** into downloadable installation packages.

## Build

Every push to `main` runs the GitHub Actions workflow in `.github/workflows/build.yml`. You can also start it manually from the **Actions** tab using **Build B-Hackers Store**.

The workflow checks out the original upstream project, installs its dependencies, and runs its documented Linux build command:

```sh
npm install
npm run package
```

Upstream source: [strukturart/bHacker-store-client](https://github.com/strukturart/bHacker-store-client) (MIT; archived upstream repository).

## Downloaded outputs

Each successful build publishes a GitHub Release containing:

- **application.zip** — the app-only KaiOS package.
- **bhacker-store.zip** — the OmniSD-compatible installer wrapper.

The Actions run also retains a ZIP artifact for 30 days.

## Important compatibility note

Building the package does not unlock app installation on every KaiOS phone. Installation depends on the phone's KaiOS version, security restrictions, and a compatible installation method. In particular, OmniSD is not supported on KaiOS 2.5.2.2 and newer.

This repository automates the upstream project's build; it does not claim to be an independently rewritten or modernized client.
