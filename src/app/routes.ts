import { createBrowserRouter } from 'react-router';
import { createElement } from 'react';
import { Root } from './Root';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OurWork } from './pages/OurWork';
import { Login } from './pages/Login';
import { Account } from './pages/Account';
import { Admin } from './pages/Admin';
import { ProtectedRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'produtos', Component: Products },
      { path: 'carrinho', Component: Cart },
      { path: 'checkout', Component: Checkout },
      { path: 'OurWork', Component: OurWork },
      { path: 'login', Component: Login },
      {
        path: 'minha-conta',
        element: createElement(ProtectedRoute, { children: createElement(Account) }),
      },
      {
        path: 'admin',
        element: createElement(ProtectedRoute, { adminOnly: true, children: createElement(Admin) }),
      },
    ],
  },
]);
