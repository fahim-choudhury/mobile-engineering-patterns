# Cart

The sample for [State management and unidirectional data flow](https://fahim-choudhury.github.io/mobile-engineering-patterns/core-patterns/state-management/). It has a product list, a cart, and a badge on the cart tab.

Start the [sample server](../README.md#run-a-project) first. Then, from this folder:

| Stack | Run | Test | Created with |
| --- | --- | --- | --- |
| Android | `cd android && ./gradlew installDebug`, then open Cart on the device | `./gradlew testDebugUnitTest` | `android create empty-activity` |
| iOS | `open ios/Cart.xcodeproj` and press Run | Cmd+U in Xcode | `xcodegen generate` |
| React Native | `cd react-native && npm install && npx expo run:ios` or `run:android` | `npm test` | `npx create-expo-app --template blank-typescript` |
| Flutter | `cd flutter && flutter run` | `flutter test` | `flutter create --platforms=ios,android` |
| KMP / CMP | `cd kmp && ./gradlew :androidApp:installDebug`, or open `kmp/iosApp/iosApp.xcodeproj` | `./gradlew :shared:testAndroidHostTest :shared:iosSimulatorArm64Test` | [KMP App Template](https://github.com/Kotlin/KMP-App-Template) |

The React Native debug build may ask to find nearby devices on Android 17. That is for loading JavaScript from your computer, so tap **Allow**.

The Xcode project in `ios/` is committed. You need XcodeGen only if you change `project.yml`.

## Try the chapter's bugs

1. Add products and compare the badge with the cart. Both read the same lines.
2. Double-tap **Place order** and watch the server's log. It prints one `created` line.
3. Add a product, wait for the message to disappear and rotate the device. The message does not come back.
4. Refuse orders with `curl -X POST 'localhost:8787/debug?failOrders=true'` and place one. The cart is kept.
5. Break the catalogue with `curl -X POST 'localhost:8787/debug?failProducts=true'` and restart the app. You see an error and a retry button, and no spinner.

## Challenge

Add **Undo** after removing a line. Search the project for `TODO(challenge)` to find the starting point. The chapter has hints.
