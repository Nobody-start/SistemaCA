
import { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'
import Login from './components/Login'
import {
  obtenerLibros, registrarLibro, actualizarLibro, eliminarLibro,
  obtenerUsuarios, registrarUsuario, actualizarUsuario, eliminarUsuario,
  obtenerPrestamos, registrarPrestamo, devolverPrestamo, eliminarPrestamo,
  obtenerLibrosMasPrestados, obtenerUsuariosMasPrestamos, cerrarSesion
} from './api'
import './App.css'

const menu = ['Inicio', 'Libros', 'Usuarios', 'Préstamos', 'Devoluciones', 'Reportes']

const libroInicial = { titulo: '', autor: '', categoria: '' }
const usuarioInicial = { nombre: '', correo: '', telefono: '', direccion: '' }
const prestamoInicial = { libroId: '', usuarioId: '', fechaDevolucion: '' }

function App() {
  const [administrador, setAdministrador] = useState(null)
  const [seccion, setSeccion] = useState('Inicio')
  const [libros, setLibros] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [prestamos, setPrestamos] = useState([])
  const [librosTop, setLibrosTop] = useState([])
  const [usuariosTop, setUsuariosTop] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [editando, setEditando] = useState(null)
  const [datos, setDatos] = useState(libroInicial)

  const esUsuario = seccion === 'Usuarios'
  const esPrestamo = seccion === 'Préstamos'

  const inicial = esPrestamo
    ? prestamoInicial
    : esUsuario ? usuarioInicial : libroInicial

  const librosDisponibles = libros.filter(libro =>
    !prestamos.some(p =>
      p.libroId === libro.id && p.estado === 'Activo'
    )
  )

  const cargarLibros = async () => {
    try {
      setLibros(await obtenerLibros())
    } catch {
      alert('No se pudieron cargar los libros')
    }
  }

  const cargarUsuarios = async () => {
    try {
      setUsuarios(await obtenerUsuarios())
    } catch {
      alert('No se pudieron cargar los usuarios')
    }
  }

  const cargarPrestamos = async () => {
    try {
      setPrestamos(await obtenerPrestamos())
    } catch {
      alert('No se pudieron cargar los préstamos')
    }
  }

  const cargarReportes = async () => {
    try {
      const [libros, usuarios] = await Promise.all([
        obtenerLibrosMasPrestados(),
        obtenerUsuariosMasPrestamos()
      ])

      setLibrosTop(libros)
      setUsuariosTop(usuarios)
    } catch {
      alert('No se pudieron cargar los reportes')
    }
  }

  useEffect(() => {
    if (administrador) {
      cargarLibros()
      cargarUsuarios()
      cargarPrestamos()
      cargarReportes()
    }
  }, [administrador])

  const cancelarFormulario = () => {
    setDatos(inicial)
    setEditando(null)
    setMostrarFormulario(false)
  }

  const guardarRegistro = async (e) => {
    e.preventDefault()

    try {
      if (esPrestamo) {
        await registrarPrestamo({
          libroId: Number(datos.libroId),
          usuarioId: Number(datos.usuarioId),
          fechaDevolucion: datos.fechaDevolucion
        })

        await cargarPrestamos()
        await cargarReportes()
      } else if (esUsuario) {
        editando
          ? await actualizarUsuario(editando, datos)
          : await registrarUsuario(datos)

        await cargarUsuarios()
      } else {
        editando
          ? await actualizarLibro(editando, datos)
          : await registrarLibro(datos)

        await cargarLibros()
      }

      cancelarFormulario()
    } catch (error) {
      alert(error.message || 'No se pudo guardar el registro')
    }
  }

  const editarRegistro = (registro) => {
    setDatos(Object.fromEntries(
      Object.keys(inicial).map(campo => [
        campo, registro[campo] || ''
      ])
    ))

    setEditando(registro.id)
    setMostrarFormulario(true)
  }

  const borrarRegistro = async (id) => {
    if (!confirm('¿Deseas eliminar este registro?')) return

    try {
      if (esPrestamo) {
        await eliminarPrestamo(id)
        await cargarPrestamos()
        await cargarReportes()
      } else if (esUsuario) {
        await eliminarUsuario(id)
        await cargarUsuarios()
      } else {
        await eliminarLibro(id)
        await cargarLibros()
      }
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el registro')
    }
  }

  const devolver = async (id) => {
    try {
      await devolverPrestamo(id)
      await cargarPrestamos()
      await cargarReportes()
    } catch (error) {
      alert(error.message || 'No se pudo registrar la devolución')
    }
  }

  const cambiarSeccion = (item) => {
    setSeccion(item)
    setBusqueda('')

    setDatos(
      item === 'Usuarios' ? usuarioInicial :
      item === 'Préstamos' ? prestamoInicial : libroInicial
    )

    setEditando(null)
    setMostrarFormulario(false)

    if (item === 'Reportes') {
      cargarReportes()
      cargarLibros()
      cargarUsuarios()
      cargarPrestamos()
    }
  }

  const exportarExcel = () => {
    const historial = prestamos.map(p => ({
      ID: p.id,
      Libro: p.libro?.titulo || '',
      Usuario: p.usuario?.nombre || '',
      'Fecha de préstamo': p.fechaPrestamo?.slice(0, 10),
      'Fecha prevista': p.fechaDevolucion?.slice(0, 10),
      'Fecha devuelto': p.fechaDevuelto?.slice(0, 10) || 'Pendiente',
      Estado: p.estado
    }))

    const librosExcel = librosTop.map(l => ({
      Libro: l.titulo,
      'Total de préstamos': l.totalPrestamos
    }))

    const usuariosExcel = usuariosTop.map(u => ({
      Usuario: u.nombre,
      'Total de préstamos': u.totalPrestamos
    }))

    const libro = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      libro,
      XLSX.utils.json_to_sheet(librosExcel),
      'Libros más prestados'
    )

    XLSX.utils.book_append_sheet(
      libro,
      XLSX.utils.json_to_sheet(usuariosExcel),
      'Usuarios con más préstamos'
    )

    XLSX.utils.book_append_sheet(
      libro,
      XLSX.utils.json_to_sheet(historial),
      'Historial de préstamos'
    )

    XLSX.writeFile(libro, 'Reportes_SistemaCA.xlsx')
  }

  const maxLibros = Math.max(...librosTop.map(l => l.totalPrestamos), 1)
  const maxUsuarios = Math.max(...usuariosTop.map(u => u.totalPrestamos), 1)

  const prestamosActivos = prestamos.filter(p => p.estado === 'Activo').length
  const prestamosDevueltos = prestamos.filter(p => p.estado === 'Devuelto').length

  const registros = esPrestamo ? prestamos : esUsuario ? usuarios : libros
  const campos = Object.keys(inicial)

  const filtrados = registros.filter(registro =>
    JSON.stringify(registro).toLowerCase().includes(busqueda.toLowerCase())
  )

  if (!administrador) {
    return <Login onLogin={setAdministrador} />
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>Sistema CA</h2>
        <p>GESTIÓN DE BIBLIOTECA</p>

        <nav>
          {menu.map(item => (
            <a
              key={item}
              href="#"
              className={seccion === item ? 'active' : ''}
              onClick={e => {
                e.preventDefault()
                cambiarSeccion(item)
              }}
            >
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main>
        <header>
          <h2>{seccion === 'Inicio' ? 'Panel principal' : seccion}</h2>

          <div>
            <span>{administrador.nombre}</span>

            <button
              style={{ marginLeft: 15 }}
              onClick={() => {
                cerrarSesion()
                setAdministrador(null)
                setSeccion('Inicio')
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        {seccion === 'Inicio' && (
          <>
            <section className="welcome">
              <h1>Bienvenido a Sistema CA</h1>
              <p>Administra los recursos de tu biblioteca desde un solo lugar.</p>
            </section>

            <section className="cards">
              {[
                ['Libros registrados', libros.length],
                ['Usuarios registrados', usuarios.length],
                ['Préstamos activos', prestamosActivos],
                ['Préstamos devueltos', prestamosDevueltos]
              ].map(([titulo, valor]) => (
                <article key={titulo}>
                  <p>{titulo}</p>
                  <h2>{valor}</h2>
                </article>
              ))}
            </section>
          </>
        )}

        {['Libros', 'Usuarios', 'Préstamos'].includes(seccion) && (
          <section>
            <div className="welcome">
              <h1>Gestión de {seccion.toLowerCase()}</h1>
              <p>Administra los registros de la biblioteca.</p>
            </div>

            <div className="acciones">
              <input
                placeholder={`Buscar ${seccion.toLowerCase()}...`}
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />

              <button onClick={() => {
                if (mostrarFormulario) cancelarFormulario()
                else {
                  setDatos(inicial)
                  setEditando(null)
                  setMostrarFormulario(true)
                }
              }}>
                {mostrarFormulario
                  ? 'Cancelar'
                  : `Nuevo ${esPrestamo ? 'préstamo' : esUsuario ? 'usuario' : 'libro'}`}
              </button>
            </div>

            {mostrarFormulario && (
              <form className="formulario" onSubmit={guardarRegistro}>
                {esPrestamo ? (
                  <>
                    <select
                      value={datos.libroId}
                      onChange={e => setDatos({ ...datos, libroId: e.target.value })}
                      required
                    >
                      <option value="">Seleccionar libro</option>
                      {librosDisponibles.map(libro => (
                        <option key={libro.id} value={libro.id}>
                          {libro.titulo}
                        </option>
                      ))}
                    </select>

                    {librosDisponibles.length === 0 && (
                      <p>No hay libros disponibles para prestar.</p>
                    )}

                    <select
                      value={datos.usuarioId}
                      onChange={e => setDatos({ ...datos, usuarioId: e.target.value })}
                      required
                    >
                      <option value="">Seleccionar usuario</option>
                      {usuarios.map(usuario => (
                        <option key={usuario.id} value={usuario.id}>
                          {usuario.nombre}
                        </option>
                      ))}
                    </select>

                    <input
                      type="date"
                      value={datos.fechaDevolucion}
                      onChange={e => setDatos({
                        ...datos,
                        fechaDevolucion: e.target.value
                      })}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </>
                ) : campos.map(campo => (
                  <input
                    key={campo}
                    placeholder={campo[0].toUpperCase() + campo.slice(1)}
                    type={campo === 'correo' ? 'email' : 'text'}
                    value={datos[campo]}
                    onChange={e => setDatos({
                      ...datos,
                      [campo]: e.target.value
                    })}
                    required
                  />
                ))}

                <button
                  type="submit"
                  disabled={esPrestamo && (
                    librosDisponibles.length === 0 || usuarios.length === 0
                  )}
                >
                  {editando ? 'Actualizar' : 'Guardar'}
                </button>
              </form>
            )}

            <table>
              <thead>
                <tr>
                  {esPrestamo ? (
                    <>
                      <th>ID</th>
                      <th>Libro</th>
                      <th>Usuario</th>
                      <th>Fecha préstamo</th>
                      <th>Fecha devolución</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : (
                    <>
                      <th>ID</th>
                      {campos.map(campo => (
                        <th key={campo}>
                          {campo[0].toUpperCase() + campo.slice(1)}
                        </th>
                      ))}
                      <th>Acciones</th>
                    </>
                  )}
                </tr>
              </thead>

              <tbody>
                {filtrados.map(registro => (
                  <tr key={registro.id}>
                    {esPrestamo ? (
                      <>
                        <td>{registro.id}</td>
                        <td>{registro.libro?.titulo}</td>
                        <td>{registro.usuario?.nombre}</td>
                        <td>{registro.fechaPrestamo?.slice(0, 10)}</td>
                        <td>{registro.fechaDevolucion?.slice(0, 10)}</td>
                        <td>{registro.estado}</td>
                        <td>
                          {registro.estado === 'Activo' && (
                            <button onClick={() => devolver(registro.id)}>
                              Devolver
                            </button>
                          )}

                          <button
                            className="eliminar"
                            onClick={() => borrarRegistro(registro.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{registro.id}</td>
                        {campos.map(campo => (
                          <td key={campo}>{registro[campo]}</td>
                        ))}
                        <td>
                          <button onClick={() => editarRegistro(registro)}>
                            Editar
                          </button>

                          <button
                            className="eliminar"
                            onClick={() => borrarRegistro(registro.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}

                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan={esPrestamo ? 7 : campos.length + 2}>
                      No se encontraron registros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        {seccion === 'Devoluciones' && (
          <section>
            <div className="welcome">
              <h1>Gestión de devoluciones</h1>
              <p>Consulta los préstamos y registra la devolución de los libros.</p>
            </div>

            <div className="acciones">
              <input
                placeholder="Buscar por libro o usuario..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
            </div>

            <table>
              <thead>
                <tr>
                  <th>Libro</th>
                  <th>Usuario</th>
                  <th>Fecha préstamo</th>
                  <th>Fecha prevista</th>
                  <th>Fecha devuelto</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>

              <tbody>
                {prestamos.filter(p =>
                  `${p.libro?.titulo} ${p.usuario?.nombre}`
                    .toLowerCase()
                    .includes(busqueda.toLowerCase())
                ).map(p => (
                  <tr key={p.id}>
                    <td>{p.libro?.titulo}</td>
                    <td>{p.usuario?.nombre}</td>
                    <td>{p.fechaPrestamo?.slice(0, 10)}</td>
                    <td>{p.fechaDevolucion?.slice(0, 10)}</td>
                    <td>{p.fechaDevuelto?.slice(0, 10) || 'Pendiente'}</td>
                    <td>{p.estado}</td>
                    <td>
                      {p.estado === 'Activo' ? (
                        <button onClick={() => devolver(p.id)}>
                          Registrar devolución
                        </button>
                      ) : 'Completada'}
                    </td>
                  </tr>
                ))}

                {prestamos.length === 0 && (
                  <tr>
                    <td colSpan="7">No hay préstamos registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        {seccion === 'Reportes' && (
          <section>
            <div className="welcome">
              <h1>Reportes generales</h1>
              <p>Resumen de la actividad de la biblioteca.</p>
            </div>

            <div className="acciones">
              <button onClick={exportarExcel}>Exportar a Excel</button>
            </div>

            <section className="cards">
              {[
                ['Total de libros', libros.length],
                ['Total de usuarios', usuarios.length],
                ['Préstamos activos', prestamosActivos],
                ['Préstamos devueltos', prestamosDevueltos],
                ['Total de préstamos', prestamos.length],
                ['Préstamos vencidos', prestamos.filter(p =>
                  p.estado === 'Activo' &&
                  new Date(p.fechaDevolucion) < new Date(new Date().toDateString())
                ).length]
              ].map(([titulo, valor]) => (
                <article key={titulo}>
                  <p>{titulo}</p>
                  <h2>{valor}</h2>
                </article>
              ))}
            </section>

            <div className="graficos">
              <article className="grafico">
                <h3>Libros más prestados</h3>
                {librosTop.map(libro => (
                  <div key={libro.libroId} style={{ marginBottom: 18 }}>
                    <p>{libro.titulo} - {libro.totalPrestamos} préstamos</p>
                    <div style={{
                      background: '#e5e9ef',
                      height: 14,
                      borderRadius: 10
                    }}>
                      <div style={{
                        background: '#29466e',
                        width: `${libro.totalPrestamos / maxLibros * 100}%`,
                        height: '100%',
                        borderRadius: 10
                      }} />
                    </div>
                  </div>
                ))}
                {librosTop.length === 0 && <p>No hay datos disponibles.</p>}
              </article>

              <article className="grafico">
                <h3>Usuarios con más préstamos</h3>
                {usuariosTop.map(usuario => (
                  <div key={usuario.usuarioId} style={{ marginBottom: 18 }}>
                    <p>{usuario.nombre} - {usuario.totalPrestamos} préstamos</p>
                    <div style={{
                      background: '#e5e9ef',
                      height: 14,
                      borderRadius: 10
                    }}>
                      <div style={{
                        background: '#5276a5',
                        width: `${usuario.totalPrestamos / maxUsuarios * 100}%`,
                        height: '100%',
                        borderRadius: 10
                      }} />
                    </div>
                  </div>
                ))}
                {usuariosTop.length === 0 && <p>No hay datos disponibles.</p>}
              </article>
            </div>

            <h3>Libros más prestados</h3>
            <table>
              <thead>
                <tr>
                  <th>Libro</th>
                  <th>Total de préstamos</th>
                </tr>
              </thead>
              <tbody>
                {librosTop.map(libro => (
                  <tr key={libro.libroId}>
                    <td>{libro.titulo}</td>
                    <td>{libro.totalPrestamos}</td>
                  </tr>
                ))}
                {librosTop.length === 0 && (
                  <tr>
                    <td colSpan="2">Todavía no hay datos disponibles.</td>
                  </tr>
                )}
              </tbody>
            </table>

            <h3>Usuarios con más préstamos</h3>
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Total de préstamos</th>
                </tr>
              </thead>
              <tbody>
                {usuariosTop.map(usuario => (
                  <tr key={usuario.usuarioId}>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.totalPrestamos}</td>
                  </tr>
                ))}
                {usuariosTop.length === 0 && (
                  <tr>
                    <td colSpan="2">Todavía no hay datos disponibles.</td>
                  </tr>
                )}
              </tbody>
            </table>

            <h3>Historial de préstamos</h3>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Libro</th>
                  <th>Usuario</th>
                  <th>Fecha préstamo</th>
                  <th>Fecha prevista</th>
                  <th>Fecha devuelto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {prestamos.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.libro?.titulo}</td>
                    <td>{p.usuario?.nombre}</td>
                    <td>{p.fechaPrestamo?.slice(0, 10)}</td>
                    <td>{p.fechaDevolucion?.slice(0, 10)}</td>
                    <td>{p.fechaDevuelto?.slice(0, 10) || 'Pendiente'}</td>
                    <td>{p.estado}</td>
                  </tr>
                ))}
                {prestamos.length === 0 && (
                  <tr>
                    <td colSpan="7">No hay datos para mostrar.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
