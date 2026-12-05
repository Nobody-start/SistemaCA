
import { useState } from 'react'
import { iniciarSesion } from '../api'

function Login({ onLogin }) {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')

  const entrar = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const usuario = await iniciarSesion({ correo, contrasena })
      onLogin(usuario)
    } catch {
      setError('Correo o contraseña incorrectos.')
    }
  }

  return (
    <div className="login">
      <form className="login-form" onSubmit={entrar}>
        <h1>Sistema CA</h1>
        <p>Gestión de biblioteca</p>

        <input
          type="email"
          placeholder="Correo electrónico"
          value={correo}
          onChange={e => setCorreo(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={contrasena}
          onChange={e => setContrasena(e.target.value)}
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit">Iniciar sesión</button>
      </form>
    </div>
  )
}

export default Login
