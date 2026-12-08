# Client Dependency Audit

Registry metadata was checked on 2026-12-07 using `npm view <package>
version license maintainers`. Maintainer identity is assessed from the
publisher's association with the upstream project; npm metadata alone is not
proof of an individual's identity. The package constraints below match
`client/package.json`. All direct packages are needed for the chosen Expo
native/web target; none are needless or suspect.

| Package | Why it is present | Assessment | Registry page checked | Maintainer assessment |
| --- | --- | --- | --- | --- |
| `expo` (`~58.1.1`) | Expo runtime, tooling, and native module integration. | Needed | [npmjs.com/package/expo](https://www.npmjs.com/package/expo) | Expo maintainers and Expo automation account; matches the upstream Expo project. |
| `expo-status-bar` (`~58.0.5`) | Cross-platform status bar used by the app. | Needed | [npmjs.com/package/expo-status-bar](https://www.npmjs.com/package/expo-status-bar) | Same Expo project maintainer group as the Expo runtime. |
| `react` (`19.3.1`) | Component model used by the screen. | Needed | [npmjs.com/package/react](https://www.npmjs.com/package/react) | React/Meta maintainers and React automation account; matches the upstream project. |
| `react-native` (`0.88.2`) | Native controls, layout, and linking used by the screen. | Needed | [npmjs.com/package/react-native](https://www.npmjs.com/package/react-native) | React Native/Meta maintainers and project contributors; matches the upstream project. |
| `react-native-web` (`0.21.4`) | Expo web rendering of React Native components. | Needed for browser testing | [npmjs.com/package/react-native-web](https://www.npmjs.com/package/react-native-web) | Upstream React Native Web maintainer and Expo/Expo-adjacent maintainers. |
| `react-dom` (`19.3.1`) | Required by Expo's web renderer. | Needed for browser build | [npmjs.com/package/react-dom](https://www.npmjs.com/package/react-dom) | React/Meta maintainers; matches the upstream project. |
| `@expo/metro-runtime` (`~58.0.18`) | Required Expo runtime bridge for web export. | Needed for browser build | [npmjs.com/package/@expo/metro-runtime](https://www.npmjs.com/package/@expo/metro-runtime) | Expo maintainer group; matches the upstream Expo project. |
| `@types/react` (`~19.3.0`, dev dependency) | Type declarations required by Expo when compiling the TypeScript screen. | Needed for development/build only | [npmjs.com/package/@types/react](https://www.npmjs.com/package/@types/react) | Microsoft types publisher; established TypeScript definitions for the React project. |

The direct packages are MIT licensed according to registry metadata. The
versioned lockfile is checked in, and `npm run check:licenses` checks the
resolved graph against the allow-list: MIT, ISC, Apache-2.0, BSD-2/3-Clause,
0BSD, BlueOak-1.0.0, CC0-1.0, CC-BY-4.0, MPL-2.0, Python-2.0, and Unlicense.
CC-BY requires attribution; MPL-2.0 is accepted as weak copyleft. For dual
license expressions, one permitted `OR` alternative is sufficient; all `AND`
terms must be allowed.

The current Expo toolchain resolves `minimatch@10.2.6`, for which `npm audit`
reports moderate advisories. This is a transitive build-tool dependency
constrained by Expo's fingerprint package. The workflow runs `npm audit` with
a high-severity failure threshold so this known moderate finding is visible in
the job log without making all pull requests fail. Revisit when Expo updates
the dependency range. The license script is authoritative for the stated
allow-list; this table is the human review record.
