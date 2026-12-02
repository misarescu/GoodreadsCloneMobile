# GoodreadsCloneMobile

Tauri 2 + React + TypeScript (Vite) app targeting desktop, iOS and Android.

## Setup

Toolchains (Bun, Rust with mobile targets, JDK) are managed by [mise](https://mise.jdx.dev):

```sh
mise trust
mise install
```

Mobile builds also need:

- **iOS:** full Xcode (not just Command Line Tools).
- **Android:** Android SDK + NDK via Android Studio, with `ANDROID_HOME` and `NDK_HOME` set
  (machine-specific values can go in `mise.local.toml`, which is gitignored).

## Tasks

| Task | Description |
| --- | --- |
| `mise run dev` | Run the desktop app in dev mode |
| `mise run build` | Build the desktop app bundle |
| `mise run ios:init` / `ios:dev` | Generate the Xcode project / run on iOS |
| `mise run android:init` / `android:dev` | Generate the Android project / run on Android |
| `mise run check` | Typecheck frontend and run clippy |
| `mise run fmt` | Format Rust code |

## Recommended IDE setup

[VS Code](https://code.visualstudio.com/) with the extensions in `.vscode/extensions.json`
(Tauri, rust-analyzer, EditorConfig, mise).

## Configuration

`VITE_API_BASE_URL` sets the API the home screen reads the catalog size from
(`GET <base>/api/stats/catalog`); it defaults to `http://localhost:8080`.
