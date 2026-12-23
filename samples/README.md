# Sample projects

Small, complete apps for the chapters of [Mobile Engineering Patterns](https://fahim-choudhury.github.io/mobile-engineering-patterns/). Each chapter has one app, built once per stack with the same screens and behaviour. The code in a chapter is read from these files when the site is built.

| Chapter | App | Projects |
| --- | --- | --- |
| [State management](https://fahim-choudhury.github.io/mobile-engineering-patterns/core-patterns/state-management/) | Cart | [android](state-management/android), [ios](state-management/ios), [react-native](state-management/react-native), [flutter](state-management/flutter), [kmp](state-management/kmp) |

## Run a project

1. Install the stack's tools. The book's [toolkit pages](https://fahim-choudhury.github.io/mobile-engineering-patterns/toolkits/overview/) list them.
2. Start the server from the repository root. It needs Node.js 22 and has no dependencies.

   ```sh
   node samples/server/server.mjs
   ```

3. For an Android emulator or phone, forward the port, so `localhost` on the device reaches your computer. Repeat this after restarting the emulator.

   ```sh
   adb reverse tcp:8787 tcp:8787
   ```

4. Follow the README in the chapter's folder.

The iOS simulator shares your Mac's network and needs no forwarding. On a physical iPhone, `localhost` is the phone itself, so use the simulator.

## Make the server misbehave

```sh
curl -X POST 'localhost:8787/debug?delayMs=5000'       # slow responses
curl -X POST 'localhost:8787/debug?failOrders=true'    # orders are refused with a 503
curl -X POST 'localhost:8787/debug?failProducts=true'  # the catalogue is unavailable
curl -X POST 'localhost:8787/debug/reset'              # defaults, and no orders
curl localhost:8787/orders                             # orders received so far
```

## Check the projects

```sh
node --test samples/server/server.test.mjs
node samples/scripts/verify.mjs state-management          # build and test every stack
node samples/scripts/verify.mjs state-management flutter  # one stack
```

## License

The code in this folder is under the [MIT license](LICENSE). The text of the book is under CC BY 4.0.

The projects started from generated templates, and the generated build files and icons keep their own licences: Android CLI (Apache 2.0), [JetBrains' KMP App Template](https://github.com/Kotlin/KMP-App-Template) (Apache 2.0), create-expo-app (MIT) and `flutter create` (BSD 3-Clause).
