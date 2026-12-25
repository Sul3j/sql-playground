import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { account, useAccount } from './konto'
import './index.css'

// Zmiana konta montuje aplikację od nowa, więc w pamięci nie zostaje kod ani baza poprzedniej osoby
function Root() {
  const { login } = useAccount()
  return <App key={login ?? ''} />
}

const render = () =>
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Root />
    </React.StrictMode>,
  )

// Gość nie czeka na nic. Czekamy (najwyżej 2 s) tylko wtedy, gdy uczeń właśnie się logował albo był tu zalogowany.
const wait = account.expected
const started = account.start()
if (wait) Promise.race([started, new Promise((r) => setTimeout(r, 2000))]).then(render)
else render()
