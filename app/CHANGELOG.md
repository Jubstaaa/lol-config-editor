# Changelog

## [3.0.3](https://github.com/Jubstaaa/lol-config-editor/compare/v3.0.2...v3.0.3) (2026-12-29)


### Bug Fixes

* **deps:** update non-major dependencies to v1.0.230 ([#119](https://github.com/Jubstaaa/lol-config-editor/issues/119)) ([58e6711](https://github.com/Jubstaaa/lol-config-editor/commit/58e6711616c8cfee03af2f03287619599aa7cc38))
* **deps:** update rust crate dirs to v7 ([#121](https://github.com/Jubstaaa/lol-config-editor/issues/121)) ([641bfe6](https://github.com/Jubstaaa/lol-config-editor/commit/641bfe60b22d1546a341350541e0b74ae41f96c1))
* **deps:** update rust crate sysinfo to v0.40.5 ([#112](https://github.com/Jubstaaa/lol-config-editor/issues/112)) ([787a7d7](https://github.com/Jubstaaa/lol-config-editor/commit/787a7d7d921542ab586373400e098c1958ea71db))

## [3.0.2](https://github.com/Jubstaaa/lol-config-editor/compare/v3.0.1...v3.0.2) (2026-12-13)


### Bug Fixes

* close the game only when the League client confirms a match ([#90](https://github.com/Jubstaaa/lol-config-editor/issues/90)) ([b6bfbde](https://github.com/Jubstaaa/lol-config-editor/commit/b6bfbde4465e74610a532258ccbfd0f258786685))
* refuse plain-text sessions on keychain refusal and concurrent commands ([#91](https://github.com/Jubstaaa/lol-config-editor/issues/91)) ([44e2a00](https://github.com/Jubstaaa/lol-config-editor/commit/44e2a007609f040c6472538d968ccea288ab384e))

## [3.0.1](https://github.com/Jubstaaa/lol-config-editor/compare/v3.0.0...v3.0.1) (2026-12-11)


### Bug Fixes

* gate releases on CI and keep the game running when the client is gone ([#83](https://github.com/Jubstaaa/lol-config-editor/issues/83)) ([f9ba4c6](https://github.com/Jubstaaa/lol-config-editor/commit/f9ba4c6b87e68f6fad099fc0dae35c287a98e96f))

## [3.0.0](https://github.com/Jubstaaa/lol-config-editor/compare/v2.4.0...v3.0.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* ship for Windows only ([#75](https://github.com/Jubstaaa/lol-config-editor/issues/75))

### Features

* run local development in Docker ([#72](https://github.com/Jubstaaa/lol-config-editor/issues/72)) ([711ce26](https://github.com/Jubstaaa/lol-config-editor/commit/711ce26ca0d5b6fd1865cd6f6d02fb03d25403ee))
* ship for Windows only ([#75](https://github.com/Jubstaaa/lol-config-editor/issues/75)) ([2e5cfb3](https://github.com/Jubstaaa/lol-config-editor/commit/2e5cfb3a84db7d9628dd08fde58dad176e6ac376))

## [2.4.0](https://github.com/Jubstaaa/lol-config-editor/compare/v2.3.1...v2.4.0) (2026-12-07)


### Features

* opt-in error reports ([#56](https://github.com/Jubstaaa/lol-config-editor/issues/56)) ([1f593d7](https://github.com/Jubstaaa/lol-config-editor/commit/1f593d7ea598036fd65e6f853422cfd6c1ba2e4e))


### Bug Fixes

* **deps:** patch cookie and url for RUSTSEC-2026-0594 and RUSTSEC-2026-0592 ([#31](https://github.com/Jubstaaa/lol-config-editor/issues/31)) ([714bb44](https://github.com/Jubstaaa/lol-config-editor/commit/714bb446ed2dac510fa2273c1ee70337799c4c3f))
* **deps:** update serde_json for RUSTSEC-2026-0649 and RUSTSEC-2026-0650 ([#61](https://github.com/Jubstaaa/lol-config-editor/issues/61)) ([4a59970](https://github.com/Jubstaaa/lol-config-editor/commit/4a59970062d838ec3aeb965caa9f174a35c2c230))
* **release:** read the app version from package.json ([#67](https://github.com/Jubstaaa/lol-config-editor/issues/67)) ([12e0a03](https://github.com/Jubstaaa/lol-config-editor/commit/12e0a031a8639e6d3b50b2ed6e0563c054ecd95d))
* write files atomically, seal saved sessions, use sysinfo for processes ([#40](https://github.com/Jubstaaa/lol-config-editor/issues/40)) ([97fedc8](https://github.com/Jubstaaa/lol-config-editor/commit/97fedc8c8f819000b16dec801dc8d2011ef41321))
