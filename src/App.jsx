import { AppStoreProvider } from './store/AppStore'
import { ConfirmProvider } from './components/Confirm'
import { useRoute } from './lib/router'
import Home from './screens/Home'
import GameEditor from './screens/GameEditor'
import MatchSetup from './screens/MatchSetup'
import MatchScreen from './screens/MatchScreen'
import History from './screens/History'

function Routes() {
  const { name, params } = useRoute()
  switch (name) {
    case 'new':
      return <GameEditor key="new" />
    case 'edit':
      return <GameEditor key={'e' + params[0]} editId={params[0]} />
    case 'duplicate':
      return <GameEditor key={'d' + params[0]} duplicateId={params[0]} />
    case 'setup':
      return <MatchSetup key={params[0]} gameId={params[0]} />
    case 'match':
      return <MatchScreen key={params[0]} matchId={params[0]} fromHistory={params[1] === 'h'} />
    case 'history':
      return <History />
    default:
      return <Home />
  }
}

export default function App() {
  return (
    <AppStoreProvider>
      <ConfirmProvider>
        <Routes />
      </ConfirmProvider>
    </AppStoreProvider>
  )
}
