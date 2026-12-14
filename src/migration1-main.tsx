// Migration 1: the home page, with an Activity & Notes section in the right panel that says it has moved; "Show me" highlights a note or activity and the Hide menu.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import './tokens/tokens.css'
import './tokens/typography.css'
import './index.css'
import './omni/index.css'
import App from './omni/App.jsx'
import { CurrentUserProvider } from './omni/CurrentUser.jsx'
import { ConversationFieldsProvider } from './omni/ConversationFields.jsx'
import { EmailNotesProvider } from './omni/EmailNotesStore.jsx'
import { ThreadViewProvider } from './omni/ThreadView.jsx'
import { ActivityNotesPanelProvider } from './omni/ActivityNotesPanel.jsx'
import { MigrationShell } from './omni/MigrationShell.jsx'
import { MovedTour } from './omni/MovedTour.jsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter initialEntries={['/']}>
      <ConversationFieldsProvider>
        <EmailNotesProvider>
          <ThreadViewProvider>
            <CurrentUserProvider>
              <ActivityNotesPanelProvider mode="redirect">
                <MigrationShell>
                  <App />
                </MigrationShell>
                <MovedTour />
              </ActivityNotesPanelProvider>
            </CurrentUserProvider>
          </ThreadViewProvider>
        </EmailNotesProvider>
      </ConversationFieldsProvider>
    </MemoryRouter>
  </StrictMode>,
)
