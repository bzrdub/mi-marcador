import { useEffect, useState } from 'react'

// Router mínimo basado en el hash: funciona offline, en cualquier subcarpeta,
// y el botón "atrás" de Android navega entre pantallas.
function parse() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  return { name: parts[0] ?? 'home', params: parts.slice(1).map(decodeURIComponent) }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const onChange = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const navigate = (path, { replace = false } = {}) => {
  const hash = '#/' + path.replace(/^\//, '')
  if (replace) window.location.replace(hash)
  else window.location.hash = hash
}
