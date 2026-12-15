import { App } from './App';
import { LavaRoom } from './lava/LavaRoom';

export function ProductRoot() {
  const product = new URLSearchParams(window.location.search).get('product');

  if (product === 'lava-room') {
    return <LavaRoom />;
  }

  return <App />;
}
