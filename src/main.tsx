import ReactDOM from 'react-dom/client'
import './index.css'
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from './store';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { installTurkishValidation } from './lib/native-validation';

import { ThemeProvider } from './components/ThemeProvider';
import { ToastContainer } from './components/Toast';
import { SessionReplay } from "@session-replay/browser"

installTurkishValidation();

// After a new deploy the old chunk files are gone; a tab still holding the old
// index.html then fails to load a lazy page. Reload once to get the new files.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'chunk-reload-at';
  const last = Number(sessionStorage.getItem(key) ?? 0);
  if (Date.now() - last < 10_000) return;
  sessionStorage.setItem(key, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

SessionReplay.init({
  projectKey: "pk_FZilCU5SFfeCSgvJZpKUWo7H",
  // Privacy: inputs are masked, SDK 1.8+ auto-masks emails/phones/IBAN/TC/cards,
  // names and street addresses carry data-sr-mask, and blocked elements carry
  // data-sr-block or data-private.
  maskAllInputs: true,
  maskTextSelector: "[data-mask]",
  blockSelector: "[data-sr-block], [data-private]",
  devtools: {
    redactKeys: ["password", "token", "accessToken", "refreshToken", "idToken", "code", "email", "phone", "tc", "iban"],
  },
})

const root = ReactDOM.createRoot(document.getElementById('root')!);

root!.render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <PersistGate persistor={persistor} loading={null}>
        <ThemeProvider>
          <ToastContainer />
          <RouterProvider router={router} />
        </ThemeProvider>
      </PersistGate>
    </Provider>
  </QueryClientProvider>
);
