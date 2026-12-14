# React.cache doesn't work in native production build

With `experiments.reactServerFunctions` enabled, `React.cache()` never caches in a native production build, because the RSC renderer runs on the web copy of React.

`Repro.tsx` is a server function that renders `<Parent><Child /></Parent>`. `Parent` sets a value on a `cache()` store and `Child` renders it, so the app should show `cache: set`.

## Steps

1. `npm install`
2. `npx expo export -p android`
3. `npx expo serve --port 8081`
4. `adb reverse tcp:8081 tcp:8081`
5. `EXPO_NO_DEPLOY=1 npx expo run:android --variant release`
6. The app shows `cache: not set`

Expected `cache: set`. In development (`npx expo start`) the app shows `cache: set`.

## Cause

The exported flight function (`dist/server/_expo/functions/_flight/[...rsc].js`) bundles the RSC renderer with module ids scoped to `?platform=web&env=react-server`. The server function bundle (`dist/server/_expo/rsc/android/Repro-*.js`) bundles its own React scoped to `?platform=android&env=react-server`. So the renderer sets its request dispatcher on the web React, while `cache()` in `Repro.tsx` reads the dispatcher of the android React, finds none, and calls the function every time.

## Workaround

Remove the platform from the module ids of `react` in `metro.config.js`, so the server function bundle uses the renderer's React:

```js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const createModuleIdFactory = config.serializer.createModuleIdFactory;
config.serializer.createModuleIdFactory = () => {
  const createModuleId = createModuleIdFactory();
  return (modulePath, context) => {
    const id = createModuleId(modulePath, context);
    return typeof id === 'string' && id.startsWith('node_modules/react/') ? id.replace(/platform=[^&]+&/, '') : id;
  };
};
module.exports = config;
```

## Notes

- `app.json` sets the expo-router `origin` to `http://localhost:8081` and `withCleartextTraffic.js` allows http in the release build so the app can reach the local server.
- `react-native-web` is installed because `npx expo export` fails without it.
- `app/index.tsx` is an empty route because the server returns "Not found" for server functions without one.
- `index.ts` sets `globalThis.__webpack_get_script_filename__`, otherwise the client throws `Property '__webpack_get_script_filename__' doesn't exist` when loading the server function.
