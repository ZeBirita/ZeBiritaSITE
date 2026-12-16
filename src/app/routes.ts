import { createBrowserRouter } from 'react-router';
import { createElement, lazy } from 'react';
import { Root } from './Root';
import { ProtectedRoute } from './components/ProtectedRoute';

const Home = lazy(() => import('./pages/Home').then(({ Home }) => ({ default: Home })));
const Products = lazy(() => import('./pages/Products').then(({ Products }) => ({ default: Products })));
const Checkout = lazy(() => import('./pages/Checkout').then(({ Checkout }) => ({ default: Checkout })));
const OurWork = lazy(() => import('./pages/OurWork').then(({ OurWork }) => ({ default: OurWork })));
const Login = lazy(() => import('./pages/Login').then(({ Login }) => ({ default: Login })));
const Account = lazy(() => import('./pages/Account').then(({ Account }) => ({ default: Account })));
const Admin = lazy(() => import('./pages/Admin').then(({ Admin }) => ({ default: Admin })));
const Legal = lazy(() => import('./pages/Legal').then(({ Legal }) => ({ default: Legal })));

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'produtos', Component: Products },
      { path: 'checkout', Component: Checkout },
      { path: 'OurWork', Component: OurWork },
      { path: 'como-funciona', Component: OurWork },
      { path: 'login', Component: Login },
      { path: 'legal', Component: Legal },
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
