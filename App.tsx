import { Suspense, use } from 'react';
import { Text, View } from 'react-native';
import { render } from './Repro';

const promise = render();

function Content() {
  return use(promise);
}

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Suspense fallback={<Text>loading</Text>}>
        <Content />
      </Suspense>
    </View>
  );
}
