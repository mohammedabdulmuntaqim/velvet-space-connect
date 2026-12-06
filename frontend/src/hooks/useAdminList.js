import { useCallback, useEffect, useState } from 'react'
import getErrorMessage from '../utils/getErrorMessage'

// fetcher: one of the functions in adminService. params: the filters and the page.
export default function useAdminList(fetcher, params) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0) // changing it loads the same page again

  const key = JSON.stringify(params)

  useEffect(() => {
    let ignore = false // an old answer must not replace a newer one
    setLoading(true)
    setError('')

    fetcher(JSON.parse(key))
      .then((res) => { if (!ignore) setData(res) })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)) })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [fetcher, key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { data, loading, error, reload }
}