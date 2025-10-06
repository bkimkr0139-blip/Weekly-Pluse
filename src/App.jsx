import { AuthProvider } from '@/contexts/AuthContext.jsx'
import Pages from '@/pages/index.jsx'

function App() {
  return (
    <AuthProvider>
      <Pages />
    </AuthProvider>
  )
}

export default App
