# bHacker Store — KaiOS 3.1 PWA

Version 1.0.25 uses the W3C PWA manifest format supported by KaiOS 3.x.

The app must be served from an HTTPS origin for installation. KaiOS 3.x has an app manager that supports installing PWA apps from a PWA website. A GitHub Release is a source distribution, not the installed app itself.

The game store downloads original HTML games into local browser storage for offline play. The app shell is cached by its service worker.

Release packaging is generated from this branch and published as a tar.gz source bundle. It is not a native KaiOS installer.

The hosted install address is the GitHub Pages site for this repository.
