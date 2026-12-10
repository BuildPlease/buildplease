import { Symbols as ParentSymbols } from '@buildplease/webkit';

export const Routes = {
  Root: {
    name: '/',
    path: '/',
  },
  Login: {
    name: 'login',
    path: '/login',
  },
  Dashboard: {
    name: 'dashboard',
    path: '/dashboard',
  },
  Zod: {
    Complex: {
      name: 'zod/complex',
      path: '/zod/complex',
    },
  },
} as const;

export const Symbols = ParentSymbols.extend({
  DI: {
    Playground: {
      Feature: {
        Dashboard: {
          ViewModel: Symbol.for('Playground.DI.Feature.Dashboard.ViewModel'),
        },
        Login: {
          ViewModel: Symbol.for('Playground.DI.Feature.Login.ViewModel'),
        },
      },
      Networking: {
        HttpClient: Symbol.for('Playground.DI.Networking.HttpClient'),
      },
      Operation: {
        Unauthorized: Symbol.for('Playground.DI.Operation.Unauthorized'),
      },
    },
  },
});
