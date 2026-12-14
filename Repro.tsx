'use server';
import { cache } from 'react';
import { Text } from 'react-native';

const getStore = cache(() => ({ value: 'not set' }));

function Parent({ children }: { children: any }) {
  getStore().value = 'set';
  return children;
}

function Child() {
  return <Text>{`cache: ${getStore().value}`}</Text>;
}

export async function render() {
  return <Parent><Child /></Parent>;
}
