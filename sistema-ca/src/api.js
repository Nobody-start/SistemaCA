
const API_URL = 'http://localhost:5070/api'

const obtenerToken = () => sessionStorage.getItem('token')

const encabezados = () => ({
  'Content-Type': 'application/json',
  ...(obtenerToken() && {
    Authorization: `Bearer ${obtenerToken()}`
  })
})

const consultar = async (url) => {
  const res = await fetch(url, {
    headers: encabezados()
  })

  if (!res.ok) throw new Error('Error al consultar')

  return res.json()
}

const guardar = async (url, metodo, datos) => {
  const res = await fetch(url, {
    method: metodo,
    headers: encabezados(),
    body: JSON.stringify(datos)
  })

  if (!res.ok) {
    const mensaje = await res.text()
    throw new Error(mensaje || 'Error al guardar')
  }

  return res.status === 204 ? null : res.json()
}

const eliminar = async (url) => {
  const res = await fetch(url, {
    method: 'DELETE',
    headers: encabezados()
  })

  if (!res.ok) throw new Error('Error al eliminar')
}

// Libros
export const obtenerLibros = () => consultar(`${API_URL}/Libros`)
export const registrarLibro = (datos) => guardar(`${API_URL}/Libros`, 'POST', datos)
export const actualizarLibro = (id, datos) => guardar(`${API_URL}/Libros/${id}`, 'PUT', datos)
export const eliminarLibro = (id) => eliminar(`${API_URL}/Libros/${id}`)

// Usuarios
export const obtenerUsuarios = () => consultar(`${API_URL}/Usuarios`)
export const registrarUsuario = (datos) => guardar(`${API_URL}/Usuarios`, 'POST', datos)
export const actualizarUsuario = (id, datos) => guardar(`${API_URL}/Usuarios/${id}`, 'PUT', datos)
export const eliminarUsuario = (id) => eliminar(`${API_URL}/Usuarios/${id}`)

// Préstamos
export const obtenerPrestamos = () => consultar(`${API_URL}/Prestamos`)
export const registrarPrestamo = (datos) => guardar(`${API_URL}/Prestamos`, 'POST', datos)
export const devolverPrestamo = (id) => guardar(`${API_URL}/Prestamos/${id}`, 'PUT', {})
export const eliminarPrestamo = (id) => eliminar(`${API_URL}/Prestamos/${id}`)

// Reportes
export const obtenerLibrosMasPrestados = () =>
  consultar(`${API_URL}/Reportes/LibrosMasPrestados`)

export const obtenerUsuariosMasPrestamos = () =>
  consultar(`${API_URL}/Reportes/UsuariosMasPrestamos`)

// Login
export const iniciarSesion = async (datos) => {
  const respuesta = await guardar(`${API_URL}/Login`, 'POST', datos)
  sessionStorage.setItem('token', respuesta.token)
  return respuesta
}

// Cerrar sesión
export const cerrarSesion = () => sessionStorage.removeItem('token')
