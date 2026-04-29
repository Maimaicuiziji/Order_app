import { PropsWithChildren, useEffect } from 'react';
import { useAuth } from './stores/auth';
import { useCart } from './stores/cart';
import './app.css';

function App({ children }: PropsWithChildren) {
  useEffect(() => {
    useAuth.getState().hydrate();
    useCart.getState().hydrate();
  }, []);
  return children as JSX.Element;
}

export default App;
